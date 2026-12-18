import { ArrowRight, ChevronRight, Sparkles } from 'lucide-react';
import { Category, flattenCategories } from '../../api/normalize';
import { navigate } from '../../routes';
import { Thumb } from '../cards';
import './categories-page.css';

type CategoriesPageProps = {
  categories: Category[];
  status?: React.ReactNode;
};

export default function CategoriesPage({ categories, status }: CategoriesPageProps) {
  const allCategories = flattenCategories(categories);
  const visibleCategories = categories.filter((category) => category.active !== false);
  const heroCategory = visibleCategories.find((category) => category.image) ?? visibleCategories[0];

  const openCategory = (slug: string) => {
    navigate('/shop?category=' + encodeURIComponent(slug));
  };

  return (
    <main className="bs-categories">
      <section className="bs-category-hero">
        <div className="bs-category-hero-copy">
          <span className="bs-category-eyebrow"><Sparkles size={14} /> THE BANDRA STREET EDIT</span>
          <h1>Categories<span>.</span><br /><em>Discover your style.</em></h1>
          <p>Explore thoughtfully curated collections, everyday essentials and statement pieces for every occasion.</p>
          <button className="bs-category-primary" onClick={() => navigate('/shop')}>
            Explore collection <ArrowRight size={17} />
          </button>
        </div>
        <div className="bs-category-hero-visual" aria-hidden="true">
          {heroCategory?.image ? (
            <Thumb src={heroCategory.image} alt="" />
          ) : (
            <div className="bs-category-hero-placeholder">B.</div>
          )}
          <div className="bs-category-hero-caption">
            <span>THE NEW SEASON</span>
            <strong>{heroCategory?.name ?? 'A considered wardrobe'}</strong>
          </div>
        </div>
        <div className="bs-category-hero-foot">01 <span>—</span> CURATED COLLECTIONS</div>
      </section>

      <section className="bs-category-section">
        <div className="bs-category-heading">
          <div>
            <span className="bs-category-eyebrow">CURATED FOR YOU</span>
            <h2>Shop by category</h2>
            <p>Find your next favourite, from everyday staples to occasion wear.</p>
          </div>
          <button className="bs-category-text-link" onClick={() => navigate('/shop')}>
            View all products <ArrowRight size={16} />
          </button>
        </div>

        {status}

        <div className="bs-category-grid">
          {visibleCategories.map((category, index) => (
            <article className="bs-category-card" key={category.id}>
              <button
                className="bs-category-image"
                onClick={() => openCategory(category.slug)}
                aria-label={`Shop ${category.name}`}
              >
                {category.image ? (
                  <Thumb src={category.image} alt={category.name} />
                ) : (
                  <span className="bs-category-image-placeholder">{category.name.slice(0, 1)}</span>
                )}
                <span className="bs-category-number">{String(index + 1).padStart(2, '0')}</span>
                <span className="bs-category-round-arrow"><ArrowRight size={19} /></span>
              </button>
              <div className="bs-category-card-meta">
                <div>
                  <h3>{category.name}</h3>
                  <p>{category.children.length ? `${category.children.length} collections` : 'Discover the edit'}</p>
                </div>
                <button onClick={() => openCategory(category.slug)} aria-label={`Explore ${category.name}`}>
                  Explore <ChevronRight size={15} />
                </button>
              </div>
              {category.children.length > 0 && (
                <div className="bs-category-subcategories">
                  {category.children.slice(0, 4).map((child) => (
                    <button key={child.id} onClick={() => openCategory(child.slug)}>
                      {child.name}<ArrowRight size={12} />
                    </button>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
        {!status && visibleCategories.length === 0 && (
          <div className="bs-category-empty">
            <h3>Collections are on their way.</h3>
            <p>Please check back soon for the latest categories.</p>
          </div>
        )}
      </section>

      {allCategories.length > 0 && (
        <section className="bs-category-discover">
          <div className="bs-category-discover-copy">
            <span className="bs-category-eyebrow">THE COMPLETE EDIT</span>
            <h2>Every detail.<br /><em>Every occasion.</em></h2>
            <p>Browse every available department and find something worth keeping.</p>
            <button className="bs-category-primary" onClick={() => navigate('/shop')}>
              Shop all products <ArrowRight size={17} />
            </button>
          </div>
          <div className="bs-category-directory">
            {allCategories.map((category, index) => (
              <button key={`${category.id}-${index}`} onClick={() => openCategory(category.slug)}>
                <span>{String(index + 1).padStart(2, '0')}</span>
                <strong>{category.name}</strong>
                <ArrowRight size={16} />
              </button>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
