#!/usr/bin/env python3
"""
Simple HTTP Server for Microservices Frontend
Run this script to serve the frontend on http://localhost:8080
"""

import http.server
import socketserver
import os
import sys
from pathlib import Path

# Configuration
PORT = 8090
DIRECTORY = Path(__file__).parent

class CustomHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)
    
    def end_headers(self):
        # Add CORS headers
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        super().end_headers()
    
    def do_OPTIONS(self):
        self.send_response(200)
        self.end_headers()

def main():
    os.chdir(DIRECTORY)
    
    with socketserver.TCPServer(("", PORT), CustomHTTPRequestHandler) as httpd:
        print("=" * 60)
        print("🚀 Microservices Frontend Server")
        print("=" * 60)
        print(f"📍 Frontend URL: http://localhost:{PORT}")
        print(f"📂 Serving from: {DIRECTORY}")
        print()
        print("🔧 Backend Services (make sure these are running):")
        print("   • Primary Service: http://localhost:9001")
        print("   • Client Service:  http://localhost:9002")
        print()
        print("⚡ Press Ctrl+C to stop the server")
        print("=" * 60)
        
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n\n👋 Server stopped. Goodbye!")
            sys.exit(0)

if __name__ == "__main__":
    main()
