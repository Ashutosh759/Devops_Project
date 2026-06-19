import { logger } from './logger';

describe('Logger Utility', () => {
  it('should be defined and have standard winston logger methods', () => {
    expect(logger).toBeDefined();
    expect(typeof logger.info).toBe('function');
    expect(typeof logger.error).toBe('function');
    expect(typeof logger.warn).toBe('function');
  });

  it('should allow logging without throwing errors', () => {
    expect(() => {
      logger.info('Test suite logs verified successfully.');
    }).not.toThrow();
  });
});
