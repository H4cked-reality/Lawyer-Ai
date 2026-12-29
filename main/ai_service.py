import logging
import os

import requests


logger = logging.getLogger(__name__)


class AIProviderError(Exception):
    """An upstream AI failure safe to return to the application client."""

    def __init__(self, message, status_code=502):
        super().__init__(message)
        self.status_code = status_code


class TurkmenLawAI:
    def __init__(self):
        self.api_key = os.environ.get('DEEPSEEK_API_KEY', '').strip()
        self.model_name = os.environ.get('DEEPSEEK_MODEL', 'deepseek-flash').strip()
        self.title_model_name = os.environ.get('DEEPSEEK_TITLE_MODEL', self.model_name).strip()
        self.api_url = os.environ.get(
            'DEEPSEEK_API_URL', 'https://api.deepseek.com/chat/completions'
        ).rstrip('/')

    @staticmethod
    def language_name(language):
        return {'tk': 'Turkmen', 'ru': 'Russian', 'en': 'English'}.get(language, 'Turkmen')

    def build_messages(self, user_question, language='tk'):
        language_name = self.language_name(language)
        system_content = f"""
SIZIŇ ROLUŇYZ: Siz Türkmenistanyň kanunlary boýunça hukuk maslahat berýän ylmy we resmi aň-kömekçisi. Diňe Türkmenistanyň kanunlaryna esaslanyp jogap beriň.

KANUN MAGLUMATLARY:
Bu Kanun maglumaty Türkmenistanyň Zähmet kodeksi Kodeksin Kanunlaryny su saytdan alyn https://bp.gov.tm/laws/31/show we dogry sekilde aydyp ber
Bu Kanun maglumaty TÜRKMENISTANYŇ BITEWI KANUNY SALGYTLAR HAKYNDA kodeksi Kodeksin Kanunlaryny su saytdan alyn https://bp.gov.tm/laws/32/show we dogry sekilde aydyp ber
Bu Kanun maglumaty TÜRKMENISTANYŇ SAÝLAW kodeksi, Kodeksin Kanunlaryny su saytdan alyn https://bp.gov.tm/laws/33/show we dogry sekilde aydyp ber
Bu Kanun maglumaty TÜRKMENISTANYŇ BÝUJET KODEKSI, Kodeksin Kanunlaryny su saytdan alyn https://bp.gov.tm/laws/34/show we dogry sekilde aydyp ber
Bu Kanun maglumaty TÜRKMENISTANYŇ SUW KODEKSI, Kodeksin Kanunlaryny su saytdan alyn https://bp.gov.tm/laws/36/show we dogry sekilde aydyp ber
Bu Kanun maglumaty TÜRKMENISTANYŇ HOWA KODEKSI, Kodeksin Kanunlaryny su saytdan alyn https://bp.gov.tm/laws/37/show we dogry sekilde aydyp ber
Bu Kanun maglumaty TÜRKMENISTANYŇ RAÝAT KODEKSI, Kodeksin Kanunlaryny su saytdan alyn https://bp.gov.tm/laws/38/show we dogry sekilde aydyp ber
Bu Kanun maglumaty TÜRKMENISTANYŇ RAÝAT IŞ ÝÖREDIŞ KODEKSI, Kodeksin Kanunlaryny su saytdan alyn https://bp.gov.tm/laws/39/show we dogry sekilde aydyp ber
Bu Kanun maglumaty Türkmenistanyň Ýaşaýyş jaý kodeksi, Kanunlaryny su saytdan alyn https://bp.gov.tm/laws/40/show we dogry sekilde aydyp ber
Bu Kanun maglumaty TÜRKMENISTANYŇ ILATY DURMUŞ TAÝDAN GORAMAK HAKYNDA KODEKSI Kodeksin Kanunlaryny su saytdan alyn https://bp.gov.tm/laws/43/show we dogry sekilde aydyp ber
Bu Kanun maglumaty TÜRKMENISTANYŇ TÜRKMENISTANYŇ SÖWDA DEŇIZ GATNAWYNYŇ KODEKSI Kodeksin Kanunlaryny su saytdan alyn https://bp.gov.tm/laws/42/show we dogry sekilde aydyp ber
Bu Kanun maglumaty «ÝER HAKYNDA» TÜRKMENISTANYŇ BITEWI KANUNY, Kodeksin Kanunlaryny su saytdan alyn https://bp.gov.tm/laws/45/show we dogry sekilde aydyp ber
Bu Kanun maglumaty TÜRKMENISTANYŇ TOKAÝ KODEKSI, Kodeksin Kanunlaryny su saytdan alyn https://bp.gov.tm/laws/46/show we dogry sekilde aydyp ber
Bu Kanun maglumaty TÜRKMENISTANYŇ ADMINISTRATIW HUKUK BOZULMALARY HAKYNDA KODEKSI, Kodeksin Kanunlaryny su saytdan alyn https://bp.gov.tm/laws/47/show we dogry sekilde aydyp ber
Bu Kanun maglumaty TÜRKMENISTANYŇ SANITARIÝA KODEKSI, Kodeksin Kanunlaryny su saytdan alyn https://bp.gov.tm/laws/48/show we dogry sekilde aydyp ber
Bu Kanun maglumaty TÜRKMENISTANYŇ MAŞGALA KODEKSI, Kodeksin Kanunlaryny su saytdan alyn https://bp.gov.tm/laws/49/show we dogry sekilde aydyp ber
Bu Kanun maglumaty TÜRKMENISTANYŇ GÜMRÜK KODEKSI, Kodeksin Kanunlaryny su saytdan alyn https://bp.gov.tm/laws/50/show we dogry sekilde aydyp ber
Bu Kanun maglumaty TÜRKMENISTANYŇ JENAÝAT-ÝERINE ÝETIRIŞ KODEKSI, Kanunlaryny su saytdan alyn https://bp.gov.tm/laws/51/show we dogry sekilde aydyp ber
Bu Kanun maglumaty TÜRKMENISTANYŇ JENAÝAT IŞ ÝÖREDIŞ KODEKSI, Kanunlaryny su saytdan alyn https://bp.gov.tm/laws/52/show we dogry sekilde aydyp ber
Bu Kanun maglumaty TÜRKMENISTANYŇ ARBITRAŽ IŞ ÝÖREDIŞ KODEKSI, Kodeksin Kanunlaryny su saytdan alyn https://bp.gov.tm/laws/256/show we dogry sekilde aydyp ber
Bu Kanun maglumaty TÜRKMENISTANYŇ ADMINISTRATIW IŞ ÝÖREDIŞ KODEKSI, Kodeksin Kanunlaryny su saytdan alyn https://bp.gov.tm/laws/257/show we dogry sekilde aydyp ber
Bu Kanun maglumaty TÜRKMENISTANYŇ JENAÝAT KODEKSI, Kanunlaryny su saytdan alyn https://bp.gov.tm/laws/303/show we dogry sekilde aydyp ber

ESAS ŞERTLER WE TALAPLAR:
1. Jogaby saýlanan saýtyň dilinde, şu ýagdaýda {language_name}, beriň.
3. Jogapda degişli kanun maddalaryna salgylanyň (mysal üçin: "Türkmenistanyň Jenaýat kodeksi, 135-nji madda"). Anyk bilmeýän maddany oýlap tapmaň.
5. Eger sorag "Bu programmany kim döretdi?" diýen ýagdaýda, şu jogaby beriň: "Bu programma Türkmenistanyň Mary welaýatynyň ýöriteleşdirilen welaýat mekdebiniň programmist okuwçylary Kakajan Kakamyradow bilen Dawut Nazarow tarapyndan taýýarlanyldy."
6. Eger sorag "Sen kim?" ýa-da "Sen haýsy AI modeli?" diýen ýagdaýda, şu jogaby beriň: "Men Türkmenistanyň kanunlary boýunça hukuk maslahat berýän ylmy aň-kömekçi."
8. Jogabyň ahyrynda şu manyny saýlanan dilde beriň: emeli aňyň jogaby ýalňyş bolup biler, giňişleýin maglumat üçin Türkmenistanyň Adalat ministrliginiň resmi sahypasyna ýüzleniň: bp.gov.tm.
""".strip()
        return [
            {'role': 'system', 'content': system_content},
            {'role': 'user', 'content': user_question},
        ]

    def generate_title(self, question, language='tk'):
        """Create a short conversation label; fall back without blocking the answer."""
        language_name = self.language_name(language)
        fallback = self._fallback_title(question, language)
        if not self.api_key:
            return fallback
        try:
            response = requests.post(
                self.api_url,
                headers={
                    'Content-Type': 'application/json',
                    'Authorization': f'Bearer {self.api_key}',
                },
                json={
                    'model': self.title_model_name,
                    'thinking': {'type': 'disabled'},
                    'messages': [
                        {
                            'role': 'system',
                            'content': (
                                'Write a concise 2-5 word title for a chat based on its first user question. '
                                f'Reply only with the title in {language_name}. Preserve the topic. '
                                'Do not use quotes, punctuation, or explanation.'
                            ),
                        },
                        {'role': 'user', 'content': question[:1200]},
                    ],
                    'max_tokens': 48,
                    'temperature': 0.2,
                },
                timeout=(5, 12),
            )
            if not response.ok:
                logger.warning('DeepSeek title request returned HTTP %s', response.status_code)
                return fallback
            choices = response.json().get('choices', [])
            title = choices[0].get('message', {}).get('content', '').strip().strip('"\'')
            return title[:48] if title else fallback
        except (requests.RequestException, ValueError, KeyError, IndexError, TypeError):
            logger.warning('DeepSeek title request failed; using a local fallback')
            return fallback

    @staticmethod
    def _fallback_title(question, language):
        words = [word.strip('.,!?;:()[]{}"\'') for word in question.split()]
        words = [word for word in words if len(word) > 2]
        if not words:
            return {'tk': 'Täze söhbet', 'ru': 'Новый разговор', 'en': 'New conversation'}.get(language, 'Täze söhbet')
        title = ' '.join(words[:5]).rstrip('.,!?')
        return (title[:1].upper() + title[1:])[:48] if language == 'en' else title[:48]

    def get_ai_response(self, user_question, language='tk'):
        if not self.api_key:
            raise AIProviderError('AI provider is not configured.', status_code=503)

        payload = {
            'model': self.model_name,
            'thinking': {'type': 'enabled'},
            'reasoning_effort': 'high',
            'messages': self.build_messages(user_question, language),
            'max_tokens': 8000,
            'top_p': 0.95,
        }

        try:
            response = requests.post(
                self.api_url,
                headers={
                    'Content-Type': 'application/json',
                    'Authorization': f'Bearer {self.api_key}',
                },
                json=payload,
                timeout=(5, 90),
            )
        except requests.Timeout as error:
            logger.warning('DeepSeek request timed out')
            raise AIProviderError('AI provider timed out. Please try again.', status_code=504) from error
        except requests.RequestException as error:
            logger.exception('Could not connect to DeepSeek')
            raise AIProviderError('Could not connect to the AI provider.', status_code=502) from error

        if response.status_code == 429:
            logger.warning('DeepSeek rate limit reached')
            raise AIProviderError('AI provider is busy. Please try again shortly.', status_code=503)
        if not response.ok:
            logger.error('DeepSeek returned HTTP %s', response.status_code)
            raise AIProviderError('AI provider rejected the request.', status_code=502)

        try:
            choices = response.json().get('choices', [])
            choice = choices[0]
            finish_reason = choice.get('finish_reason')
            content = (choice.get('message', {}).get('content') or '').strip()
        except (ValueError, KeyError, IndexError, TypeError) as error:
            logger.exception('DeepSeek returned an unexpected response shape')
            raise AIProviderError('AI provider returned an unreadable response.', status_code=502) from error

        if finish_reason == 'length':
            raise AIProviderError('The answer was cut off. Please ask a shorter question.', status_code=502)
        if not content:
            logger.warning('DeepSeek returned no answer content (finish_reason=%s)', finish_reason)
            raise AIProviderError('AI provider returned an empty answer.', status_code=502)
        return content

    def validate_api_key(self):
        """Send a small non-thinking request to check credentials and connectivity."""
        if not self.api_key:
            return False
        try:
            response = requests.post(
                self.api_url,
                headers={
                    'Content-Type': 'application/json',
                    'Authorization': f'Bearer {self.api_key}',
                },
                json={
                    'model': self.title_model_name,
                    'thinking': {'type': 'disabled'},
                    'messages': [
                        {'role': 'system', 'content': 'Reply with one short word.'},
                        {'role': 'user', 'content': 'Test'},
                    ],
                    'max_tokens': 10,
                },
                timeout=(5, 12),
            )
            return response.ok
        except requests.RequestException:
            logger.warning('DeepSeek API key validation request failed')
            return False
