/* Roytalex Platform — localStorage data layer */
(function (global) {
  const KEY = "roytalex_platform_v1";
  const SAMPLE_VIDEO = "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4";
  const SAMPLE_VIDEO_2 = "https://www.w3schools.com/html/mov_bbb.mp4";

  const defaultData = () => ({
    user: { name: "Гость", handle: "@guest" },
    posts: [
      {
        id: "p1",
        author: "Roytalex",
        handle: "@roytalex",
        text: "Добро пожаловать на платформу Roytalex Media: посты, шортсы, видео и живые обсуждения в одном тёмно-зелёном пространстве знаний.",
        createdAt: Date.now() - 1000 * 60 * 60 * 5,
        likes: 42,
        liked: false,
      },
      {
        id: "p2",
        author: "Научный круг",
        handle: "@science",
        text: "Короткий тезис дня: чем яснее формулируешь вопрос — тем быстрее ChatRoyt находит полезный ответ в статье.",
        createdAt: Date.now() - 1000 * 60 * 60 * 26,
        likes: 18,
        liked: false,
      },
    ],
    comments: {
      p1: [
        {
          id: "c1",
          author: "Мира",
          text: "Красиво и по делу. Уже хочется выложить первый шорт!",
          createdAt: Date.now() - 1000 * 60 * 40,
          likes: 3,
          liked: false,
        },
      ],
      p2: [],
    },
    videos: [
      {
        id: "v1",
        title: "Как устроена наука на Roytalex",
        description: "Обзор платформы: статьи, голос и ИИ рядом с видео.",
        author: "Roytalex",
        src: SAMPLE_VIDEO,
        poster: "",
        views: 1284,
        likes: 96,
        liked: false,
        createdAt: Date.now() - 1000 * 60 * 60 * 48,
      },
      {
        id: "v2",
        title: "Биомеханика за 5 минут",
        description: "Короткий разбор движений и нагрузки — в формате как на YouTube.",
        author: "СпортЛаб",
        src: SAMPLE_VIDEO_2,
        poster: "",
        views: 860,
        likes: 54,
        liked: false,
        createdAt: Date.now() - 1000 * 60 * 60 * 12,
      },
    ],
    videoComments: {
      v1: [
        {
          id: "vc1",
          author: "Алекс",
          text: "Отличный формат, жду продолжение.",
          createdAt: Date.now() - 1000 * 60 * 90,
          likes: 5,
          liked: false,
        },
      ],
      v2: [],
    },
    shorts: [
      {
        id: "s1",
        title: "Лист за 15 секунд",
        author: "Природа+",
        src: SAMPLE_VIDEO,
        likes: 210,
        liked: false,
        createdAt: Date.now() - 1000 * 60 * 60 * 8,
      },
      {
        id: "s2",
        title: "Код и ритм",
        author: "DevPulse",
        src: SAMPLE_VIDEO_2,
        likes: 133,
        liked: false,
        createdAt: Date.now() - 1000 * 60 * 60 * 3,
      },
    ],
    tickets: [],
  });

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) {
        const data = defaultData();
        save(data);
        return data;
      }
      return JSON.parse(raw);
    } catch {
      const data = defaultData();
      save(data);
      return data;
    }
  }

  function save(data) {
    localStorage.setItem(KEY, JSON.stringify(data));
  }

  function uid(prefix) {
    return `${prefix}_${Math.random().toString(36).slice(2, 9)}_${Date.now().toString(36)}`;
  }

  function formatTime(ts) {
    const diff = Date.now() - ts;
    const m = Math.floor(diff / 60000);
    if (m < 1) return "только что";
    if (m < 60) return `${m} мин назад`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h} ч назад`;
    const d = Math.floor(h / 24);
    return `${d} дн назад`;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  const api = {
    load,
    save,
    uid,
    formatTime,
    escapeHtml,
    SAMPLE_VIDEO,

    getUser() {
      return load().user;
    },

    setUser(name) {
      const data = load();
      data.user.name = name.trim() || "Гость";
      data.user.handle = "@" + data.user.name.toLowerCase().replace(/\s+/g, "_").slice(0, 18);
      save(data);
      return data.user;
    },

    listPosts() {
      return load().posts.slice().sort((a, b) => b.createdAt - a.createdAt);
    },

    addPost(text) {
      const data = load();
      const user = data.user;
      const post = {
        id: uid("p"),
        author: user.name,
        handle: user.handle,
        text: text.trim(),
        createdAt: Date.now(),
        likes: 0,
        liked: false,
      };
      data.posts.unshift(post);
      data.comments[post.id] = [];
      save(data);
      return post;
    },

    togglePostLike(id) {
      const data = load();
      const post = data.posts.find((p) => p.id === id);
      if (!post) return null;
      post.liked = !post.liked;
      post.likes += post.liked ? 1 : -1;
      save(data);
      return post;
    },

    getComments(postId) {
      return (load().comments[postId] || []).slice().sort((a, b) => a.createdAt - b.createdAt);
    },

    addComment(postId, text) {
      const data = load();
      if (!data.comments[postId]) data.comments[postId] = [];
      const comment = {
        id: uid("c"),
        author: data.user.name,
        text: text.trim(),
        createdAt: Date.now(),
        likes: 0,
        liked: false,
      };
      data.comments[postId].push(comment);
      save(data);
      return comment;
    },

    toggleCommentLike(postId, commentId) {
      const data = load();
      const list = data.comments[postId] || [];
      const comment = list.find((c) => c.id === commentId);
      if (!comment) return null;
      comment.liked = !comment.liked;
      comment.likes += comment.liked ? 1 : -1;
      save(data);
      return comment;
    },

    listVideos() {
      return load().videos.slice().sort((a, b) => b.createdAt - a.createdAt);
    },

    getVideo(id) {
      return load().videos.find((v) => v.id === id) || null;
    },

    addVideo({ title, description, src, author }) {
      const data = load();
      const video = {
        id: uid("v"),
        title: title.trim(),
        description: (description || "").trim(),
        author: author || data.user.name,
        src,
        poster: "",
        views: 0,
        likes: 0,
        liked: false,
        createdAt: Date.now(),
      };
      data.videos.unshift(video);
      data.videoComments[video.id] = [];
      save(data);
      return video;
    },

    bumpViews(id) {
      const data = load();
      const video = data.videos.find((v) => v.id === id);
      if (!video) return null;
      video.views += 1;
      save(data);
      return video;
    },

    toggleVideoLike(id) {
      const data = load();
      const video = data.videos.find((v) => v.id === id);
      if (!video) return null;
      video.liked = !video.liked;
      video.likes += video.liked ? 1 : -1;
      save(data);
      return video;
    },

    getVideoComments(videoId) {
      return (load().videoComments[videoId] || []).slice().sort((a, b) => a.createdAt - b.createdAt);
    },

    addVideoComment(videoId, text) {
      const data = load();
      if (!data.videoComments[videoId]) data.videoComments[videoId] = [];
      const comment = {
        id: uid("vc"),
        author: data.user.name,
        text: text.trim(),
        createdAt: Date.now(),
        likes: 0,
        liked: false,
      };
      data.videoComments[videoId].push(comment);
      save(data);
      return comment;
    },

    listShorts() {
      return load().shorts.slice().sort((a, b) => b.createdAt - a.createdAt);
    },

    addShort({ title, src, author }) {
      const data = load();
      const short = {
        id: uid("s"),
        title: title.trim() || "Без названия",
        author: author || data.user.name,
        src,
        likes: 0,
        liked: false,
        createdAt: Date.now(),
      };
      data.shorts.unshift(short);
      save(data);
      return short;
    },

    toggleShortLike(id) {
      const data = load();
      const short = data.shorts.find((s) => s.id === id);
      if (!short) return null;
      short.liked = !short.liked;
      short.likes += short.liked ? 1 : -1;
      save(data);
      return short;
    },

    listTickets() {
      return load().tickets.slice().sort((a, b) => b.createdAt - a.createdAt);
    },

    addTicket({ name, contact, topic, message }) {
      const data = load();
      const ticket = {
        id: uid("t"),
        name: name.trim(),
        contact: contact.trim(),
        topic: topic.trim(),
        message: message.trim(),
        status: "открыт",
        createdAt: Date.now(),
      };
      data.tickets.unshift(ticket);
      save(data);
      return ticket;
    },

    reset() {
      localStorage.removeItem(KEY);
      return load();
    },
  };

  global.RoytStore = api;
})(window);
