import { Head } from "@inertiajs/react";

interface SeoHeadProps {
    title: string;
    description: string;
    canonicalPath?: string;
}

export default function SeoHead({
    title,
    description,
    canonicalPath,
}: SeoHeadProps) {
    const canonicalUrl =
        typeof window !== "undefined"
            ? canonicalPath
                ? `${window.location.origin}${canonicalPath}`
                : `${window.location.origin}${window.location.pathname}`
            : canonicalPath || "";

    return (
        <Head title={title}>
            <meta
                head-key="description"
                name="description"
                content={description}
            />
            {canonicalUrl && (
                <link
                    head-key="canonical"
                    rel="canonical"
                    href={canonicalUrl}
                />
            )}
        </Head>
    );
}
