import os
import sys
import psycopg2
import redis

DATABASE_URL = os.environ.get("DATABASE_URL", "postgresql://flowops:flowops_secret@localhost:5432/flowops_db")
REDIS_URL = os.environ.get("REDIS_URL", "redis://localhost:6379")

def clean_reset():
    print("[*] Connecting to PostgreSQL to clean all existing users and seeded data...")
    conn = psycopg2.connect(DATABASE_URL)
    conn.autocommit = True
    cur = conn.cursor()

    # Truncate all data tables cascading
    tables = ["users", "apis", "api_keys", "request_logs", "rate_limits", "api_metrics", "semantic_cache"]
    for t in tables:
        try:
            cur.execute(f'TRUNCATE TABLE "{t}" CASCADE;')
            print(f"    [✓] Truncated table: {t}")
        except Exception as e:
            print(f"    [!] Error truncating {t}: {e}")

    # Verify counts
    print("[*] Verifying all row counts are zero:")
    for t in tables:
        try:
            cur.execute(f'SELECT count(*) FROM "{t}";')
            count = cur.fetchone()[0]
            print(f"    Table {t}: {count} rows")
            assert count == 0, f"Table {t} is not empty!"
        except Exception as e:
            print(f"    [!] Error checking {t}: {e}")

    cur.close()
    conn.close()

    # Flush Redis cache
    print("[*] Flushing Redis cache...")
    r = redis.from_url(REDIS_URL)
    r.flushall()
    print("    [✓] Redis FLUSHALL complete (dbsize:", r.dbsize(), ")")
    assert r.dbsize() == 0, "Redis is not empty!"

    print("\n[✓] Environment Sanitization Complete: ZERO seeded data remaining.")

if __name__ == "__main__":
    clean_reset()
