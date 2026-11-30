import { getAllBlogs } from "../../../actions/getBlogs";
import BlogCard from "@/components/modules/blogs/blogCard";
import { IBlog } from "@/interfaces/blogs.interfaces";
import { Metadata } from "next";
import { usePagination } from "@/hooks/use-pagination";
import { Pagination } from "@/components/pagination/Pagination";
import { use } from "react";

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

// Make sure this is a default export
const AllBlogsPage = async () => {
  try {
    const { blogs, meta } = await getAllBlogs();

    // Use pagination hook
    const blogsPagination = usePagination({
      totalItems: meta.total,
      defaultLimit: meta.limit,
      defaultPage: meta.page,
    });

    // Calculate current page blogs
    const startIndex = (blogsPagination.page - 1) * blogsPagination.limit;
    const endIndex = startIndex + blogsPagination.limit;
    const blogsCurrentPage = blogs?.slice(startIndex, endIndex) || [];

    return (
      <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <h2 className="text-center text-3xl sm:text-4xl lg:text-5xl font-bold mb-8">
          All Blogs
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6">
          {blogsCurrentPage?.length > 0 ? (
            blogsCurrentPage.map((post: IBlog) => <BlogCard key={post.id} post={post} />)
          ) : (
            <div className="col-span-full text-center py-12">
              <p className="text-lg sm:text-xl text-gray-600">
                No blogs found.
              </p>
            </div>
          )}
        </div>

        {/* Pagination component */}
        <Pagination
          total={meta.total}
          page={blogsPagination.page}
          onPageChange={blogsPagination.setPage}
          limit={blogsPagination.limit}
          onSearchChange={blogsPagination.setSearch}
          onFilterChange={blogsPagination.onFilterChange}
        />
      </div>
    );
  } catch (error) {
    console.error("Error fetching blogs:", error);
    return (
      <div className="py-30 px-4 max-w-7xl mx-auto">
        <h2 className="text-center text-4xl">All Blogs</h2>
        <div className="text-center text-red-500 py-8">
          <p>Error loading blogs. Please try again later.</p>
        </div>
      </div>
    );
  }
};

// Make sure this is a default export
export default AllBlogsPage;