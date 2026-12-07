// frontend/src/pages/Home.jsx
import Hero from '../components/home/Hero';
import CategoryStrip from '../components/home/CategoryStrip';
import RecommendedProducts from '../components/home/RecommendedProducts';
import './Home.css';

const Home = () => {
  return (
    <div className="home-page">
      <Hero />
      <CategoryStrip />
      <RecommendedProducts />
      
      {/* Footer placeholder */}
      <footer className="home-footer">
        <div className="container">
          <p>&copy; 2026 ABAY GEBEYA. Serving Bahir Dar City.</p>
        </div>
      </footer>
    </div>
  );
};

export default Home;