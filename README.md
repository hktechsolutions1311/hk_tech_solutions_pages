# HK Tech Solutions

The built website is in `docs/`. It includes the homepage, contact form, privacy page, legacy page redirects, and a custom 404.

## Publish from a GitHub branch

1. Extract the ZIP. In your GitHub repository, use **Code → Add file → Upload files**. Drag the whole `docs` folder into the repository root and commit it to `main`. In the **Code** tab, confirm you can open `docs/index.html`. Include `docs/.nojekyll`.
2. Open **Settings → Pages**. Under **Build and deployment**, select **Deploy from a branch**. Choose `main` and `/docs`, then click **Save**. If your default branch has a different name, use that branch throughout.
3. Once deployment succeeds, open the link shown in **Settings → Pages**. For a project repository, the address usually looks like `https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/`. The published homepage is at that address.
4. Open the homepage and Contact page, and follow a Services link. To publish the next update, commit the new `docs/` files to the selected branch.

You can upload just `docs/` and keep the other files locally for rebuilding the site. If the repository already contains the earlier `Deploy HK Tech Solutions to Pages` workflow, disable that workflow under **Actions** to stop it running on later commits. GitHub runs its own deployment after you save the branch publishing source.

[GitHub Pages branch publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site#publishing-from-a-branch)

## Configure enquiries and rebuild

The packaged homepage is ready to publish. The Contact page needs your Formspree endpoint before it can accept submissions on GitHub Pages.

1. Install Node.js 24 LTS if you plan to rebuild the site. Open a terminal in the extracted project folder containing `package.json`.
2. Open `site.config.json` and set `formEndpoint` to the form’s public endpoint from the **Integration** section of Formspree. It has the pattern `https://formspree.io/f/YOUR-FORM-ID`.
3. Set `publicUrl` to the full HTTPS address shown in **Settings → Pages**, including the repository name for a project site. This generates the site's canonical URLs, absolute social preview URLs, and sitemap. Fill in the optional contact details in the same file if you want those links displayed.
4. Run `npm run build` to regenerate `docs/`. Upload and commit the new `docs/` files, wait for deployment, then send a test enquiry and verify it in Formspree.

[Formspree HTML setup](https://help.formspree.io/articles/building-your-form/building-an-html-form/)

## Work with the source

- Change page copy in `content/pages.mjs` and service copy in `content/catalog.mjs`.
- Change styles and scripts in `assets/`.
- Run `npm run build` to regenerate the publishing folder. Run `npm run check` to check pages, links, redirects, and form handling.
- To preview the built static site locally, run `python -m http.server 8080 --directory docs` and open `http://localhost:8080/`.
- The separate Worker and database migration support the Sites version. The deployed GitHub Pages files use Formspree instead of that Worker.

If you connect a custom domain, enter it in **Settings → Pages → Custom domain**, follow GitHub’s DNS and HTTPS instructions, then set `publicUrl` to the new address and rebuild. The build preserves an existing `docs/CNAME`.

[GitHub Pages custom domain guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)

The original artwork, icons, and local fonts are included. Font and icon licenses are in `assets/` and `docs/assets/`.
