import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const client = axios.create({ baseURL: `${API_URL}/api` });

export const shortenUrl = (originalUrl, title = "") =>
  client.post("/shorten/", { original_url: originalUrl, title }).then((r) => r.data);

export const listLinks = () => client.get("/links/").then((r) => r.data);

export const getStats = (code) =>
  client.get(`/links/${code}/stats/`).then((r) => r.data);
