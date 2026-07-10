import { HealthService } from './health.service';

describe('HealthService', () => {
  it('returns status ok', () => {
    const service = new HealthService();
    const health = service.getHealth();

    expect(health.status).toBe('ok');
    expect(typeof health.timestamp).toBe('string');
  });
});
