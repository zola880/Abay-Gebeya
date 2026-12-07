// frontend/src/pages/Home.jsx
import Hero from '../components/home/Hero';
import CategoryStrip from '../components/home/CategoryStrip';
import FeaturedShops from '../components/home/FeaturedShops';
import RecommendedProducts from '../components/home/RecommendedProducts';
import SpecialOffers from '../components/home/SpecialOffers';
import Benefits from '../components/home/Benefits';
import Footer from '../components/common/Footer';
import './Home.css';

const Home = () => {
  return (
    <div className="home-page">
      <Hero />
      <CategoryStrip />
      <FeaturedShops />
      <RecommendedProducts />
      <SpecialOffers />
      <Benefits />
      <Footer />
    </div>
  );
};

export default Home;