import { getAllBlogs } from "../../../actions/getBlogs";
import { IBlog } from "@/interfaces/blogs.interfaces";
import { Metadata } from "next";
import BlogsClient from "@/components/modules/blogs/BlogsClient";

export const metadata: Metadata = {
  title: "Blogs | Rasel Shikder",
  description:
    "Read the latest articles and insights on web development, MERN stack, and software engineering by Rasel Shikder.",
  openGraph: {
    title: "Blogs | Rasel Shikder",
    description:
      "Read the latest articles and insights on web development, MERN stack, and software engineering by Rasel Shikder.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Blogs | Rasel Shikder",
    description:
      "Read the latest articles and insights on web development, MERN stack, and software engineering by Rasel Shikder.",
  },
};

export const dynamic = "force-dynamic";

export default async function BlogsPage() {
  try {
    const { blogs, meta } = await getAllBlogs();
    return <BlogsClient initialData={blogs} initialPage={meta.page} defaultLimit={meta.limit} />;
  } catch (error) {
    console.error("Error fetching blogs:", error);
    return <BlogsClient initialData={[]} initialPage={1} defaultLimit={10} />;
  }
}
