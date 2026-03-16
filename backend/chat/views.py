from django.conf import settings
import requests
from rest_framework import permissions
from rest_framework.response import Response
from rest_framework.views import APIView


def fallback_chat_answer(question):
	q = question.lower()
	allowed_topics = ["tire", "alignment", "service", "book", "booking", "wheel"]

	if not any(topic in q for topic in allowed_topics):
		return "I can only help with tire services, wheel alignment, available services, and booking."

	if "book" in q or "booking" in q:
		return "To book a service, open Services, choose one, then complete payment with PayPal."

	if "available" in q or "service" in q:
		return "Open the Services page to see all currently available services."

	if "alignment" in q or "wheel" in q:
		return "Wheel alignment improves handling, reduces uneven tire wear, and helps your car stay stable."

	return "Tire services include rotation, balancing, and alignment checks. Ask me what you need."


class ChatbotView(APIView):
	permission_classes = [permissions.AllowAny]

	def post(self, request):
		question = (request.data.get("question") or "").strip()

		if not question:
			return Response({"answer": "Please enter your question."})

		if not settings.GEMINI_API_KEY:
			return Response({"answer": fallback_chat_answer(question)})

		prompt = (
			"You are Tire & Alignment Services Platform assistant. "
			"Only answer questions about tire services, wheel alignment, available services, and how to book a service. "
			"If the user asks outside these topics, reply exactly: "
			"I can only help with tire services, wheel alignment, available services, and booking. "
			f"User question: {question}"
		)

		api_url = (
			f"{settings.GEMINI_API_BASE}/v1beta/models/{settings.GEMINI_MODEL}:generateContent"
			f"?key={settings.GEMINI_API_KEY}"
		)

		try:
			response = requests.post(
				api_url,
				json={
					"contents": [
						{
							"parts": [
								{"text": prompt}
							]
						}
					]
				},
				timeout=20,
			)
			response.raise_for_status()
			data = response.json()

			answer = "I can only help with tire services, wheel alignment, available services, and booking."
			candidates = data.get("candidates", [])
			if candidates:
				parts = candidates[0].get("content", {}).get("parts", [])
				if parts and parts[0].get("text"):
					answer = parts[0]["text"].strip()

			return Response({"answer": answer})
		except requests.RequestException:
			return Response({"answer": fallback_chat_answer(question)})
