import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { createClient } from "@supabase/supabase-js";
import "./style.css";

type Listing = {
  id: number;
  school_name: string;
  item_name: string;
  category: "书籍" | "电子产品" | "生活用品" | "其他";
  contact_info: string;
  description?: string;
  created_at: string;
};

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

const categories: Listing["category"][] = ["书籍", "电子产品", "生活用品", "其他"];

const formatDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("zh-CN", { hour12: false });
};

const App = () => {
  const [listings, setListings] = useState<Listing[]>([]);
  const [keyword, setKeyword] = useState("");
  const [selected, setSelected] = useState<Listing | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [formState, setFormState] = useState({
    school_name: "",
    item_name: "",
    category: categories[0],
    contact_info: "",
    description: "",
  });

  const fetchListings = async () => {
    try {
      setLoading(true);
      setError("");
      const { data, error } = await supabase
        .from("listings")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      setListings((data as Listing[]) ?? []);
    } catch (err) {
      setError("列表加载失败，请确认 Supabase 配置或网络。");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, []);

  const filtered = useMemo(() => {
    if (!keyword.trim()) return listings;
    return listings.filter((item) =>
      item.school_name.toLowerCase().includes(keyword.trim().toLowerCase())
    );
  }, [listings, keyword]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");
    if (!formState.school_name.trim()) {
      setFormError("学校名称不能为空");
      return;
    }
    if (!formState.item_name.trim()) {
      setFormError("物品名称不能为空");
      return;
    }
    if (!formState.contact_info.trim()) {
      setFormError("联系方式不能为空");
      return;
    }

    try {
      const { error } = await supabase.from("listings").insert({
        ...formState,
        created_at: new Date().toISOString(),
      });
      if (error) throw error;
      setIsOpen(false);
      setFormState({
        school_name: "",
        item_name: "",
        category: categories[0],
        contact_info: "",
        description: "",
      });
      fetchListings();
    } catch (err) {
      setFormError("发布失败，请稍后再试。");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="px-6 py-8 md:px-12">
        <div className="mx-auto flex max-w-6xl flex-col gap-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.4em] text-amber-300/80">
                Campus Swap
              </p>
              <h1 className="text-3xl font-semibold md:text-4xl">
                极简校园二手资源互换平台
              </h1>
              <p className="mt-3 text-sm text-slate-300 md:text-base">
                无需登录，直接发布与浏览，快速匹配同校需求。
              </p>
            </div>
            <button
              onClick={() => setIsOpen(true)}
              className="hidden rounded-full bg-amber-400 px-6 py-3 text-sm font-semibold text-slate-900 shadow-lg shadow-amber-400/40 transition hover:-translate-y-0.5 hover:bg-amber-300 md:inline-flex"
            >
              发布资源
            </button>
          </div>
          <div className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 md:flex-row md:items-center">
            <label className="flex flex-1 items-center gap-3 rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm">
              <span className="text-slate-400">学校搜索</span>
              <input
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                placeholder="输入学校名称..."
                className="w-full bg-transparent text-slate-100 outline-none"
              />
            </label>
            <div className="text-xs text-slate-400 md:text-sm">
              共 <span className="text-amber-300">{filtered.length}</span> 条资源
            </div>
            <button
              onClick={() => setIsOpen(true)}
              className="rounded-full bg-amber-400 px-5 py-2 text-sm font-semibold text-slate-900 shadow-lg shadow-amber-400/40 transition hover:-translate-y-0.5 hover:bg-amber-300 md:hidden"
            >
              发布资源
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 pb-20 md:px-12">
        {error && (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="h-40 animate-pulse rounded-2xl bg-slate-900/60" />
            ))}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((item) => (
              <button
                key={item.id}
                onClick={() => setSelected(item)}
                className="flex h-full flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 text-left transition hover:-translate-y-0.5 hover:border-amber-400/50"
              >
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>{item.school_name}</span>
                  <span>{formatDate(item.created_at)}</span>
                </div>
                <h3 className="text-lg font-semibold text-slate-100">{item.item_name}</h3>
                <p className="text-sm text-slate-300">
                  {item.description || "暂无描述"}
                </p>
                <span className="mt-auto inline-flex w-fit rounded-full bg-amber-400/10 px-3 py-1 text-xs font-semibold text-amber-200">
                  {item.category}
                </span>
              </button>
            ))}
          </div>
        )}
      </main>

      {selected && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/80 p-6">
          <div className="w-full max-w-lg rounded-3xl border border-slate-800 bg-slate-950 p-6 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-amber-300/80">资源详情</p>
                <h2 className="text-2xl font-semibold">{selected.item_name}</h2>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="rounded-full border border-slate-700 px-3 py-1 text-xs text-slate-300 hover:border-amber-300 hover:text-amber-200"
              >
                关闭
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm text-slate-300">
              <p>
                <span className="text-slate-500">学校：</span>
                {selected.school_name}
              </p>
              <p>
                <span className="text-slate-500">分类：</span>
                {selected.category}
              </p>
              <p>
                <span className="text-slate-500">联系方式：</span>
                {selected.contact_info}
              </p>
              <p>
                <span className="text-slate-500">描述：</span>
                {selected.description || "暂无"}
              </p>
            </div>
          </div>
        </div>
      )}

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-6">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-lg space-y-4 rounded-3xl border border-slate-800 bg-slate-950 p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-amber-300/80">发布资源</p>
                <h2 className="text-2xl font-semibold">填写资源信息</h2>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-full border border-slate-700 px-3 py-1 text-xs text-slate-300 hover:border-amber-300 hover:text-amber-200"
              >
                取消
              </button>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <label className="flex flex-col gap-2 text-xs text-slate-400">
                学校名称*
                <input
                  value={formState.school_name}
                  onChange={(event) =>
                    setFormState((prev) => ({ ...prev, school_name: event.target.value }))
                  }
                  className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100"
                />
              </label>
              <label className="flex flex-col gap-2 text-xs text-slate-400">
                物品名称*
                <input
                  value={formState.item_name}
                  onChange={(event) =>
                    setFormState((prev) => ({ ...prev, item_name: event.target.value }))
                  }
                  className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100"
                />
              </label>
              <label className="flex flex-col gap-2 text-xs text-slate-400">
                分类
                <select
                  value={formState.category}
                  onChange={(event) =>
                    setFormState((prev) => ({
                      ...prev,
                      category: event.target.value as Listing["category"],
                    }))
                  }
                  className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100"
                >
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-2 text-xs text-slate-400">
                联系方式*
                <input
                  value={formState.contact_info}
                  onChange={(event) =>
                    setFormState((prev) => ({ ...prev, contact_info: event.target.value }))
                  }
                  className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100"
                />
              </label>
            </div>
            <label className="flex flex-col gap-2 text-xs text-slate-400">
              详细描述
              <textarea
                value={formState.description}
                onChange={(event) =>
                  setFormState((prev) => ({ ...prev, description: event.target.value }))
                }
                rows={3}
                className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100"
              />
            </label>
            {formError && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm text-red-200">
                {formError}
              </div>
            )}
            <button
              type="submit"
              className="w-full rounded-xl bg-amber-400 px-4 py-3 text-sm font-semibold text-slate-900 shadow-lg shadow-amber-400/40 transition hover:-translate-y-0.5 hover:bg-amber-300"
            >
              发布并刷新列表
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

const root = document.getElementById("app");

if (root) {
  createRoot(root).render(<App />);
}
