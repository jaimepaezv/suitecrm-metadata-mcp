import { MetadataCache } from '../../src/core/cache.js';
import { jest } from '@jest/globals';

describe('MetadataCache', () => {
  test('should store and retrieve values', () => {
    const cache = new MetadataCache(10000);
    cache.set('key1', { value: 'test' });
    
    const retrieved = cache.get<{ value: string }>('key1');
    expect(retrieved).not.toBeNull();
    expect(retrieved?.data.value).toBe('test');
    expect(retrieved?.isHit).toBe(true);
  });

  test('should return null for non-existent keys', () => {
    const cache = new MetadataCache(10000);
    expect(cache.get('nope')).toBeNull();
  });

  test('should respect TTL', async () => {
    const cache = new MetadataCache(50); // 50ms TTL
    cache.set('key1', 'test');
    
    expect(cache.get('key1')).not.toBeNull();
    
    // allow TTL to expire
    await new Promise(resolve => setTimeout(resolve, 100));
    
    expect(cache.get('key1')).toBeNull();
  });

  test('should clear correctly', () => {
    const cache = new MetadataCache(10000);
    cache.set('key1', 'test');
    cache.clear();
    expect(cache.get('key1')).toBeNull();
  });

  test('should delete single keys', () => {
    const cache = new MetadataCache(10000);
    cache.set('key1', 'test1');
    cache.set('key2', 'test2');
    
    cache.delete('key1');
    
    expect(cache.get('key1')).toBeNull();
    expect(cache.get('key2')).not.toBeNull();
  });
});
