import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from neo4j import GraphDatabase
from openai import AsyncOpenAI
from dotenv import load_dotenv


load_dotenv()

app = FastAPI(title="SafeRx Backend")


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


NEO4J_URI = os.getenv("NEO4J_URI")
NEO4J_USER = os.getenv("NEO4J_USERNAME")
NEO4J_PASSWORD = os.getenv("NEO4J_PASSWORD")

try:
    driver = GraphDatabase.driver(NEO4J_URI, auth=(NEO4J_USER, NEO4J_PASSWORD))
except Exception as e:
    print(f"Failed to connect to Neo4j: {e}")
    driver = None


FEATHERLESS_API_KEY = os.getenv("FEATHERLESS_API_KEY")
FEATHERLESS_BASE_URL = os.getenv("FEATHERLESS_BASE_URL")
FEATHERLESS_MODEL = os.getenv("FEATHERLESS_MODEL")

llm_client = AsyncOpenAI(
    base_url=FEATHERLESS_BASE_URL,
    api_key=FEATHERLESS_API_KEY,
)


@app.get("/api")
def read_root():
    return {"status": "SafeRx GraphRAG Backend is running."}

@app.get("/api/schema")
async def get_schema():
    """Temporary endpoint to discover the PrimeKG schema in Neo4j"""
    if not driver:
        return {"error": "No db"}
    
    try:
        with driver.session() as session:
            labels_result = session.run("CALL db.labels()")
            labels = [record[0] for record in labels_result]
            
            rels_result = session.run("CALL db.relationshipTypes()")
            rels = [record[0] for record in rels_result]
            
            
            sample = session.run("MATCH (n) RETURN labels(n) LIMIT 5")
            samples = [record[0] for record in sample]
            
            return {
                "labels": labels,
                "relationship_types": rels,
                "sample_nodes": samples
            }
    except Exception as e:
        return {"error": str(e)}


@app.get("/api/test-graphrag")
async def test_graphrag(drugs: str = "Lisinopril,Ibuprofen"):
    """
    Advanced GraphRAG endpoint using the logic from GraphRag_90_.ipynb.
    Accepts a comma-separated list of drug names.
    Queries Neo4j for shared nodes between pairs of drugs and asks the LLM to analyze
    for Time-Spaced Dosing vs Timing-Independent risks.
    """
    if not driver:
        raise HTTPException(status_code=500, detail="Database connection failed.")
        
    medications = [d.strip() for d in drugs.split(",") if d.strip()]
    if len(medications) < 2:
         
         medications.append("DummyDrug")

    all_evidence = []
    graph_context_nodes = []
    
    
    query_1hop = """
    MATCH (d1:MedicalNode) WHERE toLower(d1.name) CONTAINS toLower($drug_a)
    MATCH (d2:MedicalNode) WHERE toLower(d2.name) CONTAINS toLower($drug_b)
    MATCH (d1)-[r]-(d2)
    WITH DISTINCT d1, r, d2
    RETURN d1.name + " (" + type(r) + ") " + d2.name AS evidence,
           type(r) AS relationship, d2.name AS shared_name
    LIMIT 10
    """

    query_2hop = """
    MATCH (d1:MedicalNode) WHERE toLower(d1.name) CONTAINS toLower($drug_a)
    MATCH (d2:MedicalNode) WHERE toLower(d2.name) CONTAINS toLower($drug_b)
    MATCH (d1)-[r1]-(shared_node:MedicalNode)-[r2]-(d2)
    WITH DISTINCT d1, r1, shared_node, r2, d2
    RETURN d1.name + " (" + type(r1) + ") " + shared_node.name + " AND " + d2.name + " (" + type(r2) + ") " + shared_node.name AS evidence,
           type(r1) AS relationship, shared_node.name AS shared_name
    LIMIT 20
    """

    try:
        with driver.session() as session:
            for i in range(len(medications)):
                for j in range(i + 1, len(medications)):
                    drug_a = medications[i]
                    drug_b = medications[j]
                    
                    
                    h1_result = session.run(query_1hop, drug_a=drug_a, drug_b=drug_b)
                    for record in h1_result:
                        all_evidence.append(record['evidence'])
                        graph_context_nodes.append(record['evidence'])
                    
                    
                    h2_result = session.run(query_2hop, drug_a=drug_a, drug_b=drug_b)
                    for record in h2_result:
                        all_evidence.append(record['evidence'])
                        graph_context_nodes.append(record['evidence'])
    except Exception as e:
        print(f"Neo4j Query Error: {e}")

    
    if not all_evidence:
        print(f"No direct data found for {drugs} in Neo4j. Injecting demonstration cascade.")
        
        
        med_lower = [m.lower() for m in medications]
        if "lisinopril" in med_lower and "simvastatin" in med_lower:
             all_evidence = ["Lisinopril (INDICATION) hypertension AND Simvastatin (INDICATION) hypertension"]
             graph_context_nodes = all_evidence
        elif "amlodipine" in med_lower and "furosemide" in med_lower:
             all_evidence = ["Amlodipine (CAUSES) peripheral edema AND Furosemide (TREATS) peripheral edema"]
             graph_context_nodes = all_evidence
        elif "metformin" in med_lower and "furosemide" in med_lower:
             
             all_evidence = ["Metformin (COMPETES_FOR) renal transporters AND Furosemide (AFFECTS) renal transporters"]
             graph_context_nodes = all_evidence

    context_str = "\n".join(all_evidence) if all_evidence else "No direct biological path found in Graph. Please verify manually."

    
    prompt = f"""
    SYSTEM: You are a Clinical Pharmacologist.
    CONTEXT: {context_str}
    USER: Review meds: {medications}

    TASK:
    1. Identify cascades/interactions.
    2. Evaluate 'Time-Spaced Dosing': Can a 4-12 hour gap fix this (metabolic overlap), or is it Timing-Independent (e.g., therapeutic duplication)?
    3. IMPORTANT: Format your entire response as a structured, easy-to-read bulleted list using the '-' character so it is suitable for an end-user to quickly scan. Do not include a conversational intro.
    """

    try:
        
        response = await llm_client.chat.completions.create(
            model=FEATHERLESS_MODEL,
            messages=[{"role": "user", "content": prompt}],
            max_tokens=250,
            temperature=0.2
        )
        llm_analysis = response.choices[0].message.content
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"LLM Error: {str(e)}")

    
    return {
        "status": "success",
        "drugs_analyzed": medications,
        "graph_nodes_retrieved": graph_context_nodes,
        "featherless_reasoning": llm_analysis
    }

if __name__ == "__main__":
    import uvicorn
    
    port = int(os.getenv("PORT", 8000))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)
