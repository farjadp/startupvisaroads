import { describe, it, expect } from 'vitest';
import { splitVideos } from '../article-videos';

describe('splitVideos', () => {
  it('turns a paragraph holding only a YouTube link into a video segment', () => {
    const html = '<p>before</p>\n<p><strong><a href="https://www.youtube.com/watch?v=_omWl_wuDPI" target="_blank" rel="noopener noreferrer">مشاهده ویدئو</a></strong></p>\n<h2>after</h2>';
    expect(splitVideos(html)).toEqual([
      { kind: 'html', html: '<p>before</p>\n' },
      { kind: 'video', id: '_omWl_wuDPI', title: 'مشاهده ویدئو' },
      { kind: 'html', html: '\n<h2>after</h2>' },
    ]);
  });

  it('reads the title through the page\'s bdi and external-link additions', () => {
    const html = '<p><strong><a href="https://www.youtube.com/watch?v=_omWl_wuDPI" target="_blank">آموزش <bdi dir="ltr">Evidence</bdi><span data-sr-added="" aria-hidden="true"> ↗</span><span data-sr-added="" class="sr-only"> (پیوند بیرونی)</span></a></strong></p>';
    expect(splitVideos(html)).toEqual([{ kind: 'video', id: '_omWl_wuDPI', title: 'آموزش Evidence' }]);
  });

  it('leaves YouTube links inside running text and other links alone', () => {
    const html = '<p>watch <a href="https://www.youtube.com/watch?v=_omWl_wuDPI">this</a> now</p><li><a href="https://youtu.be/_omWl_wuDPI">x</a></li><p><a href="https://example.com">y</a></p>';
    expect(splitVideos(html)).toEqual([{ kind: 'html', html }]);
  });

  it('returns the body unchanged when there is no video', () => {
    expect(splitVideos('<p>a</p>')).toEqual([{ kind: 'html', html: '<p>a</p>' }]);
  });
});
