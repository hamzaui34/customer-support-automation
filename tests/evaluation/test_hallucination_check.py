original_email = "I cannot access my account because I forgot my password."

summary = "The customer cannot access their account because their password was stolen."

unsupported_claims = [
    "password was stolen",
    "server database is corrupted",
    "account was permanently deleted"
]

def check_claim(summary, claim, original_email):
    if claim not in original_email and claim in summary:
        return True
    else:
        return False

detected_count = 0

for claim in unsupported_claims:
    result = check_claim(summary, claim, original_email)
    print(f"Claim: {claim} | Found: {result}")

    if result:
        detected_count += 1

print("========== HALLUCINATION CHECK ==========")
print(f"Total claims checked: {len(unsupported_claims)}")
print(f"Unsupported claims detected: {detected_count}")
print("=========================================")