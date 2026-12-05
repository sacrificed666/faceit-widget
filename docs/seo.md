# 🔎 SEO

| What                      | Where                                                                          |
| ------------------------- | ------------------------------------------------------------------------------ |
| 🏷️ Title and description  | `generateMetadata` of `[locale]/layout.tsx`, in the language of the page       |
| 🔗 Canonical and hreflang | `alternates()` in `features/seo/model/seo.ts`, with `x-default`                |
| 🖼️ Share image            | `[locale]/opengraph-image.tsx`: the title and a drawn widget, per language     |
| 🧾 Structured data        | A `WebApplication` with a free offer, the author and the version               |
| 🗺️ Sitemap                | The builder in every language with its alternates; the widget page is left out |
| 🤖 Robots                 | Open on production, closed everywhere else (`isIndexable`)                     |

The widget page sends `noindex, nofollow`: it is a tool for OBS, not a page for search results.
