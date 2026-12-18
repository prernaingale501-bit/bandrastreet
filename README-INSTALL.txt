# BandraStreet Categories Page Update

This ZIP contains the redesigned Categories page component and its scoped stylesheet.

## Files
- `src/storefront/pages/CategoriesPage.tsx`
- `src/storefront/pages/categories-page.css`

## Apply the update

1. Copy both files into the matching locations in your BandraStreet React project.
2. Open `src/storefront/Storefront.tsx`.
3. Add this import with the other page imports:

   `import CategoriesPage from './pages/CategoriesPage';`

4. Find the existing `case 'categories'` in the `Shell` route switch. Replace that case with:

   `case 'categories': page = <CategoriesPage categories={categories} status={categoryStatus} />; break;`

5. Keep the existing category API, header, footer, product listing and other routes unchanged.
6. Run your usual build command (for example `npm run build`) and test `/categories`.

## Notes
- Uses the existing `Category`, `flattenCategories`, `navigate` and `Thumb` exports.
- Category cards and subcategory links navigate to the existing `/shop?category=...` route.
- All styles are scoped under `.bs-categories` to avoid changing other pages.
- Category photos come from your existing category API. If the API does not provide a category image, a designed placeholder is shown.
