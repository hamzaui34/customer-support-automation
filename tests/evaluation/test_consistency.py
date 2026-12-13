
from customer_support_automation.agent import ticket_agent

record_email = "i want dark theme for my app."
record_email2 = "my app crashes everytime i try to watch something on it."

emails = [record_email, record_email2]

for email in emails:

    predictions = []
    category_counts = {}

    # Run the same email through the AI five times
    for attempt in range(1, 6):

        response = ticket_agent.run_sync(email)
        category = response.output.category

        predictions.append(category)

        print(f"Email: {email} | Attempt: {attempt} | Category: {category}")

    # Count how many times each category appeared
    for category in predictions:

        if category in category_counts:
            category_counts[category] += 1

        else:
            category_counts[category] = 1

    print("\nCategory Counts:", category_counts)
    print("=" * 60)

    highest_count = max(category_counts.values())
    total_attempt = len(predictions)
    consistency = (highest_count/total_attempt)*100
    print(f"Consistency: {consistency}%")