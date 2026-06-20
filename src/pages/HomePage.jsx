import axios from "axios";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import Product from "../components/Product";
import { me as apiMe, getToken } from "../lib/clientAuth";

const HomePage = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [products, setProducts] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const getProducts = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get("http://localhost:3000/api/products");
      console.log(response.data)
      setProducts(response.data);
      setIsLoading(false);
    } catch (error) {
      toast.error(error.message);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getProducts();
    (async () => {
      try {
        const res = await apiMe();
        if (res.ok) setCurrentUser(res.data?.user ?? null);
      } catch (e) {}
    })();
    getFavorites();
  }, []);

  const getFavorites = async () => {
    try {
      const token = getToken();
      const res = await axios.get('/api/products/favorites', { headers: { Authorization: token ? `Bearer ${token}` : '' } });
      if (res.data && res.data.favorites) setFavorites(res.data.favorites);
    } catch (e) {
      // ignore
    }
  };

  const toggleFavorite = async (product) => {
    try {
      const token = getToken();
      const headers = { Authorization: token ? `Bearer ${token}` : '' };
      const isFav = favorites.some(f => f._id === product._id);
      if (isFav) {
        await axios.delete(`/api/products/${product._id}/favorite`, { headers });
      } else {
        await axios.post(`/api/products/${product._id}/favorite`, {}, { headers });
      }
      await getFavorites();
    } catch (e) {
      toast.error('Could not update favorites');
    }
  };

  const q = searchQuery.trim().toLowerCase();
  const filteredProducts = products.filter(p => {
    const matchesQuery = !q || ((p.name||'').toLowerCase().includes(q) || (p.description||'').toLowerCase().includes(q));
    const matchesCategory = categoryFilter === 'All' || (p.category || 'Other') === categoryFilter;
    return matchesQuery && matchesCategory;
  });

  return (
    <div>
      <div>
        <Link
          to="/create"
          className="inline-block mt-4 shadow-md bg-blue-700 text-white rounded-sm px-4 py-2 font-bold hover:bg-blue-600 hover:cursor-pointer"
        >
          Create a Product
        </Link>
      </div>
      <div className="mt-5 flex gap-6">
        <div className="flex-1">
          <div className="mb-4 flex gap-4 items-center">
            <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search products..." className="flex-1 border p-2 rounded" />
            <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="border p-2 rounded">
              <option>All</option>
              <option>Food</option>
              <option>Electronics</option>
              <option>Clothing</option>
              <option>Books</option>
              <option>Other</option>
            </select>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {isLoading ? (
              "Loading"
            ) : (
              <>
                {products.length > 0 ? (
                  <>
                    {filteredProducts.map((product, index) => {
                      const isFav = favorites.some(f => f._id === product._id);
                      return (
                        <Product
                          key={index}
                          product={product}
                          getProducts={getProducts}
                          currentUser={currentUser}
                          isFavorited={isFav}
                          onToggleFavorite={() => toggleFavorite(product)}
                        />
                      );
                    })}
                  </>
                ) : (
                  <div className="mt-4 bg-gray-800 text-white font-serif p-4">
                    There is no product
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        <aside className="w-80">
          <div className="bg-white p-4 rounded shadow">
            <h3 className="font-semibold mb-3">Your Favorites</h3>
            {favorites.length === 0 ? (
              <div className="text-sm text-gray-600">No favorites yet.</div>
            ) : (
              <div className="space-y-3">
                {favorites.map(f => (
                  <div key={f._id} className="flex items-center gap-3 border-b pb-2">
                    <img src={f.image} className="w-16 h-16 object-cover" />
                    <div>
                      <div className="font-semibold">{f.name}</div>
                      <div className="text-sm">${f.price}</div>
                      <button onClick={() => toggleFavorite(f)} className="text-sm text-blue-600 mt-1">Remove</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};

export default HomePage;
