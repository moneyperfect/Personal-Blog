import { NextResponse } from 'next/server';
import { getAllPosts } from '@/lib/blog';
import { getAllProjects } from '@/lib/projects';

export const revalidate = 300;

export async function GET() {
    const [posts, projects] = await Promise.all([
        getAllPosts('zh'),
        Promise.resolve(getAllProjects('zh')),
    ]);

    const latestPosts = posts.slice(0, 3).map((post) => ({
        slug: post.slug,
        title: post.frontmatter.title,
        date: post.frontmatter.date,
        category: post.frontmatter.category || '随笔',
    }));

    const featuredProjects = projects.slice(0, 3).map((project) => ({
        slug: project.slug,
        name: project.name,
        stack: project.techStack[0] || 'Lab',
        href: project.detailPage || `/zh/projects/${project.slug}`,
    }));

    return NextResponse.json(
        {
            posts: latestPosts,
            projects: featuredProjects,
        },
        {
            headers: {
                'Cache-Control': 'public, max-age=300, s-maxage=300',
            },
        },
    );
}
