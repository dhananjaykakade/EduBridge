"""
Test script for RAG API
Tests all endpoints to verify the system is working correctly
"""
import requests
import json
from pathlib import Path
import time


BASE_URL = "http://localhost:8000"


def print_section(title):
    """Print a section header"""
    print("\n" + "=" * 70)
    print(f"🧪 {title}")
    print("=" * 70)


def test_health():
    """Test health endpoint"""
    print_section("Testing Health Endpoint")
    
    try:
        response = requests.get(f"{BASE_URL}/health")
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        
        if response.status_code == 200:
            data = response.json()
            if data.get("status") == "healthy":
                print("✅ Health check passed")
                return True
            else:
                print("⚠️  System is degraded")
                return False
        else:
            print("❌ Health check failed")
            return False
            
    except Exception as e:
        print(f"❌ Error: {e}")
        return False


def test_status():
    """Test status endpoint"""
    print_section("Testing Status Endpoint")
    
    try:
        response = requests.get(f"{BASE_URL}/status")
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        
        if response.status_code == 200:
            print("✅ Status endpoint working")
            return True
        else:
            print("❌ Status endpoint failed")
            return False
            
    except Exception as e:
        print(f"❌ Error: {e}")
        return False


def test_ingest_url():
    """Test URL ingestion"""
    print_section("Testing URL Ingestion")
    
    # Test with a simple Wikipedia article
    test_urls = [
        "https://en.wikipedia.org/wiki/Machine_learning"
    ]
    
    try:
        response = requests.post(
            f"{BASE_URL}/ingest/url",
            json={
                "urls": test_urls,
                "source_name": "Wikipedia ML"
            }
        )
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        
        if response.status_code == 200:
            print("✅ URL ingestion successful")
            return True
        else:
            print("❌ URL ingestion failed")
            return False
            
    except Exception as e:
        print(f"❌ Error: {e}")
        return False


def test_query():
    """Test query endpoint"""
    print_section("Testing Query Endpoint")
    
    test_query = "What is machine learning?"
    
    try:
        response = requests.post(
            f"{BASE_URL}/query",
            json={
                "query": test_query,
                "top_k": 3
            }
        )
        
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"\n📝 Question: {test_query}")
            print(f"\n💬 Answer:\n{data.get('answer')}")
            print(f"\n📚 Sources used: {data.get('chunks_used')}")
            print(f"\n🔍 Sources: {data.get('sources')[:2]}")  # Show first 2 sources
            print("\n✅ Query successful")
            return True
        else:
            print(f"Response: {json.dumps(response.json(), indent=2)}")
            print("❌ Query failed")
            return False
            
    except Exception as e:
        print(f"❌ Error: {e}")
        return False


def test_flashcards():
    """Test flashcard generation"""
    print_section("Testing Flashcard Generation")
    
    try:
        response = requests.post(
            f"{BASE_URL}/generate-flashcards",
            json={
                "count": 3,
                "style": "question_answer"
            }
        )
        
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"\n📇 Generated {data.get('total_generated')} flashcards")
            
            for i, card in enumerate(data.get('flashcards', [])[:2], 1):
                print(f"\n--- Flashcard {i} ---")
                print(f"Q: {card.get('question')}")
                print(f"A: {card.get('answer')[:100]}...")  # Show first 100 chars
            
            print("\n✅ Flashcard generation successful")
            return True
        else:
            print(f"Response: {json.dumps(response.json(), indent=2)}")
            print("❌ Flashcard generation failed")
            return False
            
    except Exception as e:
        print(f"❌ Error: {e}")
        return False


def run_all_tests():
    """Run all tests"""
    print("\n" + "=" * 70)
    print("🚀 EduBridge RAG API - Test Suite")
    print("=" * 70)
    
    results = {}
    
    # Test 1: Health
    results['health'] = test_health()
    time.sleep(1)
    
    # Test 2: Status
    results['status'] = test_status()
    time.sleep(1)
    
    # Test 3: Ingest URL (this will take some time)
    print("\n⏳ This may take 30-60 seconds...")
    results['ingest'] = test_ingest_url()
    time.sleep(2)
    
    # Test 4: Query
    results['query'] = test_query()
    time.sleep(1)
    
    # Test 5: Flashcards
    results['flashcards'] = test_flashcards()
    
    # Summary
    print_section("Test Summary")
    
    total = len(results)
    passed = sum(1 for v in results.values() if v)
    
    print(f"\nTotal Tests: {total}")
    print(f"Passed: {passed}")
    print(f"Failed: {total - passed}")
    
    for test_name, result in results.items():
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"  {test_name.upper()}: {status}")
    
    if passed == total:
        print("\n🎉 All tests passed!")
        return True
    else:
        print("\n⚠️  Some tests failed. Check the output above for details.")
        return False


if __name__ == "__main__":
    try:
        # Check if server is running
        try:
            requests.get(f"{BASE_URL}/health", timeout=2)
        except requests.exceptions.RequestException:
            print("❌ Error: API server is not running!")
            print("📝 Please start the server first:")
            print("   python start_server.py")
            exit(1)
        
        # Run tests
        success = run_all_tests()
        
        print("\n" + "=" * 70)
        print("🏁 Test run complete")
        print("=" * 70 + "\n")
        
        exit(0 if success else 1)
        
    except KeyboardInterrupt:
        print("\n\n👋 Tests cancelled by user")
        exit(0)
    except Exception as e:
        print(f"\n\n❌ Unexpected error: {e}")
        exit(1)
