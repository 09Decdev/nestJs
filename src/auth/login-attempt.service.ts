import Redis from 'ioredis';
import { LockerException } from 'src/port/exception/custom.exception';

export class LoginAttemptService {
  private readonly LOGIN_LIMIT = 5;
  private readonly TTL_SECONDS = 15 * 60;

  constructor(private readonly redis: Redis) {}

  async checkLocker(username: String) {
    const isLocker = await this.redis.get(`locked_account:${username}`);
    if (isLocker) {
      throw new LockerException();
    }
  }

  async recordFailed(username: string) {
    const key = `failed_login:${username}`;
    const current = Number(await this.redis.get(key)) || 0;
    const temp = current + 1;
    await this.redis.set(key, temp, 'EX', this.TTL_SECONDS);

    if (temp > this.LOGIN_LIMIT) {
      await this.redis.set(
        `locked_account:${username}`,
        '1',
        'EX',
        this.TTL_SECONDS,
      );
    }
  }

  async reset(username: String) {
    await this.redis.del(`failed_login:${username}`);
    await this.redis.del(`locked_account:${username}`);
  }
}
