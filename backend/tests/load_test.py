"""
ArenaRush Load Test Script
Simulates multiple concurrent WebSocket bot clients connecting to a match,
sending continuous movement and attack input vectors, and tracking latency & frame rates.
"""
import asyncio
import time
import json
import websockets

BACKEND_WS_URL = "ws://localhost:8000/ws/room/LOADTEST-ROOM"

async def simulate_bot_player(bot_id: int, duration_seconds: int = 10):
    url = f"{BACKEND_WS_URL}?token=mock-load-test-token"
    sent_count = 0
    recv_count = 0
    latencies = []

    try:
        async with websockets.connect(url) as ws:
            start_time = time.time()
            while time.time() - start_time < duration_seconds:
                # Send ping
                t0 = time.time()
                ping_msg = json.dumps({"type": "player_ping", "data": {"time": t0}})
                await ws.send(ping_msg)
                sent_count += 1

                # Send movement input
                move_msg = json.dumps({
                    "type": "player_move",
                    "data": {"dx": (bot_id % 3) - 1, "dy": (bot_id % 2) - 1}
                })
                await ws.send(move_msg)
                sent_count += 1

                # Read incoming frame with timeout
                try:
                    response = await asyncio.wait_for(ws.recv(), timeout=0.2)
                    recv_count += 1
                    data = json.loads(response)
                    if data.get("type") == "pong":
                        ping_sent = data.get("data", {}).get("time", t0)
                        latencies.append((time.time() - ping_sent) * 1000)
                except asyncio.TimeoutError:
                    pass

                await asyncio.sleep(0.033)  # ~30 updates/sec

    except Exception as e:
        print(f"Bot {bot_id} exception: {e}")

    avg_lat = sum(latencies) / len(latencies) if latencies else 0.0
    return sent_count, recv_count, avg_lat

async def run_load_test(num_bots: int = 10, duration: int = 5):
    print(f"🚀 Starting load test with {num_bots} concurrent bot connections for {duration}s...")
    tasks = [simulate_bot_player(i, duration) for i in range(num_bots)]
    results = await asyncio.gather(*tasks, return_exceptions=True)

    total_sent = 0
    total_recv = 0
    all_latencies = []

    for res in results:
        if isinstance(res, tuple):
            s, r, lat = res
            total_sent += s
            total_recv += r
            if lat > 0:
                all_latencies.append(lat)

    avg_latency = sum(all_latencies) / len(all_latencies) if all_latencies else 0.0
    print("=" * 50)
    print("📊 LOAD TEST RESULTS SUMMARY")
    print("=" * 50)
    print(f"Concurrent Players: {num_bots}")
    print(f"Total Sent Messages: {total_sent}")
    print(f"Total Received Messages: {total_recv}")
    print(f"Average Round-Trip Latency: {avg_latency:.2f} ms")
    print("=" * 50)

if __name__ == "__main__":
    asyncio.run(run_load_test())
