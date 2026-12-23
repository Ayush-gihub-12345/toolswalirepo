// The YouTube Data API calls each tool may make. ":name" is filled in from what the visitor typed. The route
// (app/api/qubit/youtube) adds the key, so it never reaches the browser.
export const YOUTUBE_CALLS = {
 "youtube-video-stats": {
  "default": {
   "path": "videos",
   "query": {
    "part": "snippet,statistics,contentDetails",
    "id": ":videoId"
   }
  }
 },
 "youtube-channel-stats": {
  "byId": {
   "path": "channels",
   "query": {
    "part": "snippet,statistics,contentDetails",
    "id": ":channelId"
   }
  },
  "byHandle": {
   "path": "channels",
   "query": {
    "part": "snippet,statistics,contentDetails",
    "forHandle": ":handle"
   }
  },
  "search": {
   "path": "search",
   "query": {
    "part": "snippet",
    "type": "channel",
    "maxResults": "1",
    "q": ":query"
   }
  }
 },
 "youtube-video-comparison": {
  "default": {
   "path": "videos",
   "query": {
    "part": "snippet,statistics,contentDetails",
    "id": ":videoIds"
   }
  }
 },
 "youtube-channel-id-finder": {
  "byId": {
   "path": "channels",
   "query": {
    "part": "snippet,contentDetails",
    "id": ":channelId"
   }
  },
  "byHandle": {
   "path": "channels",
   "query": {
    "part": "snippet,contentDetails",
    "forHandle": ":handle"
   }
  },
  "search": {
   "path": "search",
   "query": {
    "part": "snippet",
    "type": "channel",
    "maxResults": "1",
    "q": ":query"
   }
  }
 },
 "youtube-trending-explorer": {
  "default": {
   "path": "videos",
   "query": {
    "part": "snippet,statistics,contentDetails",
    "chart": "mostPopular",
    "regionCode": ":region",
    "videoCategoryId": ":categoryId",
    "maxResults": "25"
   }
  }
 },
 "youtube-playlist-analyzer": {
  "items": {
   "path": "playlistItems",
   "query": {
    "part": "contentDetails",
    "playlistId": ":playlistId",
    "maxResults": "50"
   }
  },
  "videos": {
   "path": "videos",
   "query": {
    "part": "snippet,statistics,contentDetails",
    "id": ":videoIds"
   }
  }
 },
 "youtube-comment-analyzer": {
  "default": {
   "path": "commentThreads",
   "query": {
    "part": "snippet",
    "videoId": ":videoId",
    "order": ":order",
    "maxResults": ":maxResults"
   }
  }
 },
 "youtube-upload-consistency": {
  "byId": {
   "path": "channels",
   "query": {
    "part": "snippet,contentDetails",
    "id": ":channelId"
   }
  },
  "byHandle": {
   "path": "channels",
   "query": {
    "part": "snippet,contentDetails",
    "forHandle": ":handle"
   }
  },
  "search": {
   "path": "search",
   "query": {
    "part": "snippet",
    "type": "channel",
    "maxResults": "1",
    "q": ":query"
   }
  },
  "items": {
   "path": "playlistItems",
   "query": {
    "part": "contentDetails",
    "playlistId": ":playlistId",
    "maxResults": ":maxResults"
   }
  },
  "videos": {
   "path": "videos",
   "query": {
    "part": "snippet,statistics",
    "id": ":videoIds"
   }
  }
 },
 "youtube-video-benchmark": {
  "video": {
   "path": "videos",
   "query": {
    "part": "snippet,statistics",
    "id": ":videoId"
   }
  },
  "channel": {
   "path": "channels",
   "query": {
    "part": "contentDetails",
    "id": ":channelId"
   }
  },
  "items": {
   "path": "playlistItems",
   "query": {
    "part": "contentDetails",
    "playlistId": ":playlistId",
    "maxResults": "25"
   }
  },
  "videos": {
   "path": "videos",
   "query": {
    "part": "statistics",
    "id": ":videoIds"
   }
  }
 },
 "youtube-channel-analyzer": {
  "byId": {
   "path": "channels",
   "query": {
    "part": "snippet,statistics,contentDetails",
    "id": ":channelId"
   }
  },
  "byHandle": {
   "path": "channels",
   "query": {
    "part": "snippet,statistics,contentDetails",
    "forHandle": ":handle"
   }
  },
  "search": {
   "path": "search",
   "query": {
    "part": "snippet",
    "type": "channel",
    "maxResults": "1",
    "q": ":query"
   }
  },
  "items": {
   "path": "playlistItems",
   "query": {
    "part": "contentDetails",
    "playlistId": ":playlistId",
    "maxResults": "25"
   }
  },
  "videos": {
   "path": "videos",
   "query": {
    "part": "snippet,statistics,contentDetails",
    "id": ":videoIds"
   }
  }
 },
 "youtube-tag-extractor": {
  "default": {
   "path": "videos",
   "query": {
    "part": "snippet",
    "id": ":videoId"
   }
  }
 },
 "youtube-channel-comparison": {
  "byId": {
   "path": "channels",
   "query": {
    "part": "snippet,statistics",
    "id": ":channelId"
   }
  },
  "byHandle": {
   "path": "channels",
   "query": {
    "part": "snippet,statistics",
    "forHandle": ":handle"
   }
  },
  "search": {
   "path": "search",
   "query": {
    "part": "snippet",
    "type": "channel",
    "maxResults": "1",
    "q": ":query"
   }
  }
 },
 "youtube-outlier-finder": {
  "byId": {
   "path": "channels",
   "query": {
    "part": "contentDetails",
    "id": ":channelId"
   }
  },
  "byHandle": {
   "path": "channels",
   "query": {
    "part": "contentDetails",
    "forHandle": ":handle"
   }
  },
  "search": {
   "path": "search",
   "query": {
    "part": "snippet",
    "type": "channel",
    "maxResults": "1",
    "q": ":query"
   }
  },
  "items": {
   "path": "playlistItems",
   "query": {
    "part": "contentDetails",
    "playlistId": ":playlistId",
    "maxResults": "25"
   }
  },
  "videos": {
   "path": "videos",
   "query": {
    "part": "snippet,statistics",
    "id": ":videoIds"
   }
  }
 },
 "youtube-video-metadata-inspector": {
  "default": {
   "path": "videos",
   "query": {
    "part": "snippet,status,contentDetails",
    "id": ":videoId"
   }
  }
 },
 "youtube-live-status-checker": {
  "default": {
   "path": "videos",
   "query": {
    "part": "snippet,liveStreamingDetails",
    "id": ":videoId"
   }
  }
 },
 "youtube-video-search": {
  "default": {
   "path": "search",
   "query": {
    "part": "snippet",
    "type": "video",
    "q": ":query",
    "order": ":order",
    "publishedAfter": ":publishedAfter",
    "videoDuration": ":duration",
    "maxResults": ":maxResults"
   }
  }
 },
 "youtube-shorts-eligibility-checker": {
  "default": {
   "path": "videos",
   "query": {
    "part": "snippet,contentDetails",
    "id": ":videoId"
   }
  }
 },
 "youtube-views-per-day-calculator": {
  "default": {
   "path": "videos",
   "query": {
    "part": "snippet,statistics",
    "id": ":videoId"
   }
  }
 },
 "youtube-video-topic-finder": {
  "default": {
   "path": "videos",
   "query": {
    "part": "snippet,topicDetails",
    "id": ":videoId"
   }
  }
 },
 "youtube-channel-topic-finder": {
  "byId": {
   "path": "channels",
   "query": {
    "part": "snippet,topicDetails",
    "id": ":channelId"
   }
  },
  "byHandle": {
   "path": "channels",
   "query": {
    "part": "snippet,topicDetails",
    "forHandle": ":handle"
   }
  },
  "search": {
   "path": "search",
   "query": {
    "part": "snippet",
    "type": "channel",
    "maxResults": "1",
    "q": ":query"
   }
  }
 },
 "youtube-channel-logo-banner-downloader": {
  "byId": {
   "path": "channels",
   "query": {
    "part": "snippet,brandingSettings",
    "id": ":channelId"
   }
  },
  "byHandle": {
   "path": "channels",
   "query": {
    "part": "snippet,brandingSettings",
    "forHandle": ":handle"
   }
  },
  "search": {
   "path": "search",
   "query": {
    "part": "snippet",
    "type": "channel",
    "maxResults": "1",
    "q": ":query"
   }
  }
 },
 "youtube-playlist-video-extractor": {
  "default": {
   "path": "playlistItems",
   "query": {
    "part": "snippet,contentDetails",
    "playlistId": ":playlistId",
    "maxResults": "50"
   }
  }
 },
 "youtube-region-restriction-checker": {
  "default": {
   "path": "videos",
   "query": {
    "part": "snippet,contentDetails",
    "id": ":videoId"
   }
  }
 },
 "youtube-category-list-explorer": {
  "default": {
   "path": "videoCategories",
   "query": {
    "part": "snippet",
    "regionCode": ":region"
   }
  }
 }
};

// The creator tools share a few shapes of call.
const video = (part) => ({ path: "videos", query: { part, id: ":videoIds" } });
const channel = (part) => ({ byId: { path: "channels", query: { part, id: ":channelId" } }, byHandle: { path: "channels", query: { part, forHandle: ":handle" } }, search: { path: "search", query: { part: "snippet", type: "channel", maxResults: "1", q: ":query" } } });
const items = { path: "playlistItems", query: { part: "contentDetails", playlistId: ":playlistId", maxResults: "50", pageToken: ":page" } };
const comments = { path: "commentThreads", query: { part: "snippet", videoId: ":videoId", order: ":order", searchTerms: ":words", maxResults: "100", textFormat: "plainText", pageToken: ":page" } };
const find = (type) => ({ path: "search", query: { part: "snippet", type, q: ":query", regionCode: ":region", order: ":order", maxResults: "50" } });
const BASIC = "snippet,statistics,contentDetails", COUNT = "snippet,statistics";
Object.assign(YOUTUBE_CALLS, {
  ...Object.fromEntries(["youtube-comment-finder", "youtube-comment-picker", "youtube-comment-downloader", "youtube-first-comment-finder", "youtube-comment-mood-checker"].map((id) => [id, { video: video(COUNT), comments }])),
  ...Object.fromEntries(["youtube-description-extractor", "youtube-hashtag-extractor", "youtube-chapter-extractor", "youtube-citation-generator", "youtube-video-share-post-maker"].map((id) => [id, { video: video("snippet,contentDetails") }])),
  ...Object.fromEntries(["youtube-view-counter", "youtube-like-counter"].map((id) => [id, { video: { ...video(COUNT), fresh: true } }])),
  "youtube-live-viewer-counter": { video: { ...video("snippet,liveStreamingDetails"), fresh: true } },
  "youtube-dislike-viewer": { video: video(COUNT) },
  "youtube-engagement-calculator": { video: video(COUNT) },
  "youtube-virality-checker": { video: video(COUNT), ...channel(COUNT) },
  "youtube-category-checker": { video: video("snippet"), categories: { path: "videoCategories", query: { part: "snippet", regionCode: "US" } }, items, ...channel("snippet,contentDetails") },
  "youtube-video-seo-checker": { video: video(BASIC) },
  "youtube-video-license-checker": { video: video("snippet,status,contentDetails") },
  "youtube-video-visibility-checker": { video: video("snippet,status,contentDetails"), find: find("video") },
  "youtube-subscriber-counter": Object.fromEntries(Object.entries(channel(COUNT)).map(([k, c]) => [k, { ...c, fresh: k !== "search" }])),
  "youtube-channel-keywords-extractor": channel("snippet,brandingSettings"),
  "youtube-channel-contact-finder": channel("snippet,brandingSettings"),
  "youtube-rss-feed-generator": channel("snippet"),
  "youtube-handle-checker": { byHandle: channel("snippet,statistics").byHandle },
  "youtube-channel-tracker": channel(COUNT),
  "youtube-monetization-checker": { ...channel("snippet,statistics,contentDetails,status"), items, video: video(BASIC) },
  "youtube-channel-audit": { ...channel("snippet,statistics,contentDetails,brandingSettings,status"), items, video: video(BASIC) },
  ...Object.fromEntries(["youtube-channel-video-list", "youtube-best-time-to-post"].map((id) => [id, { ...channel(BASIC), items, video: video(BASIC) }])),
  "youtube-playlist-length-calculator": { items, video: video("contentDetails") },
  "youtube-channel-search": { find: find("channel"), channels: { path: "channels", query: { part: COUNT, id: ":channelIds" } } },
  "youtube-similar-channel-finder": { ...channel("snippet,statistics,brandingSettings"), find: find("channel"), channels: { path: "channels", query: { part: COUNT, id: ":channelIds" } } },
  "youtube-rank-checker": { find: find("video") },
  "youtube-keyword-competition-checker": { find: find("video"), video: video(BASIC) },
  "random-youtube-video": { popular: { path: "videos", query: { part: COUNT, chart: "mostPopular", regionCode: ":region", videoCategoryId: ":categoryId", maxResults: "50" } } },
  "youtube-milestone-maker": channel(COUNT),
  "youtube-influencer-finder": { find: find("channel"), channels: { path: "channels", query: { part: COUNT, id: ":channelIds" } } },
  "youtube-top-channels": { popular: { path: "videos", query: { part: "snippet", chart: "mostPopular", regionCode: ":region", videoCategoryId: ":categoryId", maxResults: "50", pageToken: ":page" } }, channels: { path: "channels", query: { part: COUNT, id: ":channelIds", maxResults: "50" } } },
  "creative-commons-music-finder": { find: { path: "search", query: { part: "snippet", type: "video", q: ":query", videoLicense: "creativeCommon", videoCategoryId: "10", videoDuration: ":length", maxResults: "50" } } },
  "youtube-bulk-video-stats": { video: video(BASIC) },
  "youtube-upload-date-checker": { video: video("snippet,liveStreamingDetails") },
  "youtube-live-stream-finder": { find: { path: "search", query: { part: "snippet", type: "video", eventType: "live", q: ":query", order: ":order", maxResults: "50" } }, video: { ...video("snippet,liveStreamingDetails"), fresh: true } },
  "youtube-channel-age-checker": channel(COUNT),
  "youtube-first-video-finder": { ...channel(BASIC), items, video: video(BASIC), old: { path: "search", query: { part: "snippet", type: "video", channelId: ":channelId", publishedBefore: ":before", order: "date", maxResults: "50" } } },
  ...Object.fromEntries(["youtube-most-viewed-videos-finder", "youtube-channel-video-search", "youtube-shorts-vs-long-videos"].map((id) => [id, { ...channel(BASIC), items, video: video(BASIC) }])),
  ...Object.fromEntries(["youtube-playlist-duplicate-finder", "youtube-playlist-shuffler"].map((id) => [id, { items, video: video("snippet,contentDetails") }])),
  ...Object.fromEntries(["youtube-top-commenters-finder", "youtube-comment-question-finder", "youtube-comment-word-counter"].map((id) => [id, { comments }])),
  "youtube-competitor-tag-finder": { find: find("video"), video: video(BASIC) },
});
