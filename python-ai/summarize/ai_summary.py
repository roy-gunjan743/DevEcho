import openai
import os

def summarize_context(context: dict) -> str:
    api_key = os.getenv('OPENAI_API_KEY')
    if not api_key:
        return 'No API key set.'
    openai.api_key = api_key
    prompt = f"Summarize this developer work state: {context}"
    try:
        response = openai.Completion.create(
            engine="text-davinci-003",
            prompt=prompt,
            max_tokens=100,
            temperature=0.5
        )
        return response.choices[0].text.strip()
    except Exception as e:
        return f'AI summary error: {e}'
