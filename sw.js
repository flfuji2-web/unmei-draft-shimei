"use strict";
/* ================================================================
   運命のドラフト指名 — サービスワーカー
   - アプリの核（index / オフライン画面 / マニフェスト / アイコン）だけを
     インストール時に事前キャッシュします。CSS・JS は index.html 内蔵です。
   - 音声MP3（332本）は事前キャッシュしません。初回再生時に実行時
     キャッシュへ入り、2回目以降はオフラインでも再生できます。
   - オフラインでページを開いたときは offline.html を表示します。
   核の内容を更新したら CACHE_VERSION を上げてください。
   ================================================================ */
var CACHE_VERSION = "v1";
var CORE_CACHE = "unmei-draft-core-" + CACHE_VERSION;
var MEDIA_CACHE = "unmei-draft-media-" + CACHE_VERSION;

/* サービスワーカー自身と同じ階層を基点にした相対パス */
var CORE_ASSETS = [
  "./",
  "index.html",
  "offline.html",
  "assets/manifest.webmanifest",
  "assets/icon-180.png",
  "assets/icon-192.png",
  "assets/icon-512.png",
  "assets/icon-maskable-512.png"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CORE_CACHE).then(function (cache) {
      return cache.addAll(CORE_ASSETS);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        if (key !== CORE_CACHE && key !== MEDIA_CACHE) {
          return caches.delete(key);
        }
        return null;
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener("fetch", function (event) {
  var request = event.request;
  if (request.method !== "GET") return;

  var url;
  try { url = new URL(request.url); } catch (e) { return; }
  /* 外部ドメイン（広告など）はそのままブラウザに任せる */
  if (url.origin !== self.location.origin) return;
  /* ZIPダウンロードはキャッシュしない */
  if (url.pathname.slice(-4) === ".zip") return;

  /* ページ遷移：オンラインなら最新を取りに行き、失敗したら
     キャッシュ済みページ → オフライン画面の順にフォールバック */
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).then(function (response) {
        var copy = response.clone();
        caches.open(CORE_CACHE).then(function (cache) {
          cache.put("index.html", copy);
        });
        return response;
      }).catch(function () {
        return caches.match("index.html").then(function (cached) {
          if (cached) return cached;
          return caches.match("offline.html");
        });
      })
    );
    return;
  }

  /* 音声MP3：キャッシュ優先。なければ取得して実行時キャッシュに保存し、
     次回からオフラインでも再生できるようにする */
  if (url.pathname.slice(-4) === ".mp3") {
    event.respondWith(
      caches.open(MEDIA_CACHE).then(function (cache) {
        return cache.match(request).then(function (cached) {
          if (cached) return cached;
          return fetch(request).then(function (response) {
            if (response && response.status === 200) {
              cache.put(request, response.clone());
            } else if (response && response.status === 206) {
              /* 範囲リクエストで部分応答が返った場合は、裏で完全な
                 ファイルを取り直してキャッシュしておく */
              fetch(request.url).then(function (full) {
                if (full && full.status === 200) cache.put(request, full);
              }).catch(function () { /* 取れなくても再生は続行 */ });
            }
            return response;
          });
        });
      })
    );
    return;
  }

  /* その他の同一オリジンGET（アイコン・マニフェストなど）：
     キャッシュ優先で返し、裏で最新を取り直す */
  event.respondWith(
    caches.match(request).then(function (cached) {
      var network = fetch(request).then(function (response) {
        if (response && response.status === 200) {
          var copy = response.clone();
          caches.open(CORE_CACHE).then(function (cache) {
            cache.put(request, copy);
          });
        }
        return response;
      }).catch(function () { return null; });
      return cached || network.then(function (response) {
        if (response) return response;
        throw new Error("offline");
      });
    })
  );
});
