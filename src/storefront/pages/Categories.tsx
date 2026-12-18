import { ArrowRight } from 'lucide-react';
import IMG_HERO from '../assets/campaign.jpg';
import IMG_BANNER from '../images/editorial-hero.jpg';
import { Category } from '../../api/normalize';
import { navigate } from '../../routes';
import { COMPANY } from '../../company';

const TINTS = ['tint-sage', 'tint-stone', 'tint-blush'];

export default function Categories({ categories, categoryStatus }: { categories: Category[]; categoryStatus: React.ReactNode }) {
  const open = (c: Category) => navigate('/shop?category=' + encodeURIComponent(c.slug));
  return (
    <div className="cat-page">
      <section className="cat-hero">
        <img src={IMG_HERO} alt="" />
        <div>
          <h1 className="font-serif-ed">Categories</h1>
          <p>Discover your style</p>
          <span className="cat-rule" />
        </div>
      </section>

      <div className="cat-wrap">
        {categoryStatus}
        <div className="cat-grid">
          {categories.map((c, i) => (
            <button key={c.id} className={`cat-card ${TINTS[i % 3]}`} onClick={() => open(c)}>
              {c.image ? <img src={c.image} alt="" loading="lazy" /> : <span className="cat-initial font-serif-ed" aria-hidden>{c.name.slice(0, 1)}</span>}
              <span className="cat-name font-serif-ed">{c.name}</span>
              <span className="cat-arrow" aria-hidden><ArrowRight size={18} /></span>
            </button>
          ))}
        </div>

        <section className="cat-banner">
          <img src={IMG_BANNER} alt="" />
          <div>
            <h2 className="font-serif-ed">New Season<br />New Style</h2>
            <p>Upgrade your wardrobe with {COMPANY.legalName}</p>
            <button onClick={() => navigate('/latest-arrivals')}>Shop Now <ArrowRight size={16} /></button>
          </div>
        </section>
      </div>
    </div>
  );
}
