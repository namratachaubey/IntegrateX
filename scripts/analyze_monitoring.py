"""Summarize IntegrateX monitoring data using Python's standard library."""
import json
import os
import urllib.request
from collections import Counter

BASE_URL = os.getenv("INTEGRATEX_API_URL", "http://localhost:5000/api")

def fetch_summary():
    request = urllib.request.Request(f"{BASE_URL}/monitoring/summary")
    with urllib.request.urlopen(request, timeout=10) as response:
        return json.loads(response.read().decode("utf-8"))

def main():
    try:
        data = fetch_summary()
    except Exception as exc:
        print(f"Could not retrieve monitoring data: {exc}")
        print("Start the backend and make sure MongoDB is connected, then run this script again.")
        return
    total = data.get("total", 0)
    successful = data.get("successful", 0)
    failed = data.get("failed", 0)
    print("\\nIntegrateX Monitoring Report")
    print("=" * 30)
    print(f"Requests analyzed : {total}")
    print(f"Successful        : {successful}")
    print(f"Failed            : {failed}")
    print(f"Success rate      : {data.get('successRate', 0)}%")
    print(f"Average latency   : {data.get('avgLatency', 0)} ms")
    print(f"Webhook events    : {data.get('webhooks', 0)}")
    if total:
        print("\\nAnalysis:")
        if failed:
            print(f"- {failed} request(s) failed. Review the Request History page for status 0 or non-2xx responses.")
        else:
            print("- No failed requests in the latest analyzed sample.")
        if data.get("avgLatency", 0) > 1000:
            print("- Average latency is above 1 second; investigate slow endpoints.")
        else:
            print("- Average latency is within 1 second for this sample.")
    else:
        print("\\nNo request data yet. Send requests from the IntegrateX workspace first.")

if __name__ == "__main__":
    main()
