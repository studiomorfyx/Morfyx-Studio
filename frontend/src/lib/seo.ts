export const SITE_URL = "https://www.morfyxstudio.com";

/** Head tags for a public page: search title, description, share card and canonical address. */
export function pageSeo({ title, description, path }: { title: string; description: string; path: string }) {
    const url = `${SITE_URL}${path}`;
    return {
        meta: [
            { title },
            { name: "description", content: description },
            { property: "og:title", content: title },
            { property: "og:description", content: description },
            { property: "og:url", content: url },
        ],
        links: [{ rel: "canonical", href: url }],
    };
}

/** Head tags for account pages, which should not appear in search results. */
export function privatePageSeo(title: string) {
    return { meta: [{ title }, { name: "robots", content: "noindex" }] };
}
