from tests.evaluation.dataset import evaluation_dataset
from customer_support_automation.agent import ticket_agent

category_correct_count = 0
urgency_correct_count = 0

true_positive = 0
false_positive = 0
true_negative = 0
false_negative =0

for record in evaluation_dataset:
    record_email = record["email"]
    expected_category = record["expected_category"]
    expected_urgency = record["expected_urgency"]
    print(f"Email: {record_email}")
    print(f"Expected Category: {expected_category}")
    print(f"Expected Urgency: {expected_urgency}")

    response = ticket_agent.run_sync(record_email)
    ai_category = response.output.category
    ai_urgency = response.output.urgency

    print(f"AI Category: {ai_category}")
    print(f"AI Urgency: {ai_urgency}")
    print("_" *50)

    category_correct = ai_category == expected_category
    urgency_correct = ai_urgency == expected_urgency

    if category_correct:
        category_correct_count += 1

    if urgency_correct:
        urgency_correct_count += 1    

    if expected_urgency=="high" and ai_urgency=="high":
        true_positive += 1
        
    if expected_urgency!="high" and ai_urgency=="high":
        false_positive += 1

    if expected_urgency!="high" and ai_urgency!="high":
        true_negative += 1

    if expected_urgency=="high" and ai_urgency!="high":
        false_negative += 1        

    print(f"Category Correct: {category_correct}")
    print(f"Urgency Correct: {urgency_correct}")


total_records = len(evaluation_dataset)

category_accuracy = (category_correct_count / total_records) * 100
urgency_accuracy = (urgency_correct_count / total_records) * 100

if true_positive + false_positive > 0:
    precision = true_positive / (true_positive + false_positive)
else:
    precision = 0

if true_positive + false_negative > 0:
    recall = true_positive / (true_positive + false_negative)
else:
    recall = 0

if precision + recall > 0:
    F1_score = 2* (precision * recall) / (precision + recall)
else:
    F1_score = 0    

print(f"Total Records: {total_records}")
print(f"True Positive: {true_positive}")
print(f"False Positive: {false_positive}")
print(f"True Negative: {true_negative}")
print(f"False Negative: {false_negative}")
print(f"Category Accuracy: {category_accuracy:.2f}%")
print(f"Urgnecy Accuracy: {urgency_accuracy:.2f}%")
print(f"Precision: {precision * 100:.2f}")
print(f"Recall: {recall * 100:.2f}")
print(f"F1 Score: {F1_score * 100:.2f}")