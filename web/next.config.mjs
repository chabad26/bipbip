export default {
  devIndicators: false,
  allowedDevOrigins: ["127.0.0.1"],
  async rewrites() {
    return [
      { source: "/api/:path*", destination: "http://127.0.0.1:3111/:path*" },
    ];
  },
};
