import sys
import json
import asyncio
from graphon_client import GraphonClient

# Read input from Node.js
try:
    command = sys.argv[1]
    payload = json.loads(sys.argv[2])
    api_key = payload.get("apiKey")
    
    client = GraphonClient(api_key=api_key)

    async def get_world_intro():
        # In a real hackathon, you'd likely query a pre-made group.
        # For this demo, we check if we can list files to prove auth works,
        # OR we just simulate a query if you haven't uploaded files yet.
        
        # DEMO MODE: If you have a Group ID, put it here.
        # Otherwise, we list groups to prove connection.
        groups = await client.list_groups()
        
        # If we have groups, query the first one for lore
        if groups:
            response = await client.query_group(
                group_id=groups[0].group_id,
                query=f"Tell me about the {payload['theme']} world."
            )
            print(json.dumps({"result": response.answer}))
        else:
            # Fallback if no data uploaded yet, just to confirm API Key worked
            print(json.dumps({"result": f"Graphon Connected. No lore files found, but API Key is valid for {payload['theme']}."}))

    if command == "enter_world":
        asyncio.run(get_world_intro())

except Exception as e:
    print(json.dumps({"error": str(e)}))