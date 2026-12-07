import { describe, expect, it } from 'vitest';
import { centerCrop, recommendedPhotoRatio } from './image-crop';

describe('upload recommendations', () => {
  it('matches portrait leader frames', () => {
    expect(recommendedPhotoRatio('leader', 'image')).toBe('3:4');
  });
  it('matches wide directory frames', () => {
    expect(recommendedPhotoRatio('department', 'image')).toBe('10:7');
  });
  it('matches live video frames', () => {
    expect(recommendedPhotoRatio('live', 'image')).toBe('16:9');
  });
  it('never crops payment instructions or logos', () => {
    expect(recommendedPhotoRatio('homepage', 'bankDetailsImage')).toBe('none');
    expect(recommendedPhotoRatio('homepage', 'givingAccount_123_image')).toBe('none');
    expect(recommendedPhotoRatio('settings', 'logo')).toBe('none');
  });
});

describe('centerCrop', () => {
  it('returns the full frame when ratio is none', () => {
    expect(centerCrop(800, 1200, 'none')).toEqual({ sx: 0, sy: 0, sw: 800, sh: 1200 });
  });

  it('trims the sides of a wide photo for a portrait card', () => {
    const crop = centerCrop(1600, 900, '3:4');
    expect(crop.sh).toBe(900);
    expect(crop.sw).toBe(675);
    expect(crop.sy).toBe(0);
    expect(crop.sx).toBe(Math.round((1600 - 675) / 2));
  });

  it('trims top and bottom of a tall photo for a wide card', () => {
    const crop = centerCrop(800, 1200, '10:7');
    expect(crop.sw).toBe(800);
    expect(crop.sh).toBe(560);
    expect(crop.sx).toBe(0);
    expect(crop.sy).toBe(320);
  });

  it('keeps the whole photo when it already matches the ratio', () => {
    expect(centerCrop(1000, 700, '10:7')).toEqual({ sx: 0, sy: 0, sw: 1000, sh: 700 });
  });
});
