import React, { useState } from 'react';
import { restaurantStore } from '../../store/restaurantStore';
import { MenuItem, DietaryBadge } from '../../types';
import { Modal } from '../common/Modal';
import { 
  Plus, 
  Search, 
  Sparkles, 
  Edit2, 
  Trash2, 
  Eye, 
  EyeOff, 
  Utensils, 
  DollarSign, 
  Clock,
  Check
} from 'lucide-react';

export const MenuManager: React.FC = () => {
  const menuItems = restaurantStore.getMenuItems();
  const categories = restaurantStore.getCategories();

  const [selectedCat, setSelectedCat] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);

  // Form State
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState(categories[0]?.id || 'cat-starters');
  const [formDesc, setFormDesc] = useState('');
  const [formPrice, setFormPrice] = useState(25);
  const [formImage, setFormImage] = useState('https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80');
  const [formDietary, setFormDietary] = useState<DietaryBadge[]>([]);

  const filteredItems = menuItems.filter(item => {
    if (selectedCat !== 'all' && item.categoryId !== selectedCat) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return item.name.toLowerCase().includes(q) || item.description.toLowerCase().includes(q);
    }
    return true;
  });

  const handleOpenAdd = () => {
    setEditingItem(null);
    setFormName('');
    setFormCategory(categories[0]?.id || 'cat-starters');
    setFormDesc('');
    setFormPrice(30);
    setFormDietary([]);
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (item: MenuItem) => {
    setEditingItem(item);
    setFormName(item.name);
    setFormCategory(item.categoryId);
    setFormDesc(item.description);
    setFormPrice(item.price);
    setFormImage(item.imageUrl);
    setFormDietary(item.dietary);
    setIsAddModalOpen(true);
  };

  const handleToggleDietary = (badge: DietaryBadge) => {
    if (formDietary.includes(badge)) {
      setFormDietary(formDietary.filter(b => b !== badge));
    } else {
      setFormDietary([...formDietary, badge]);
    }
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;

    const catObj = categories.find(c => c.id === formCategory);

    if (editingItem) {
      restaurantStore.updateMenuItem(editingItem.id, {
        name: formName,
        categoryId: formCategory,
        categoryName: catObj ? catObj.name : 'Course',
        description: formDesc,
        price: formPrice,
        imageUrl: formImage,
        dietary: formDietary
      });
    } else {
      restaurantStore.addMenuItem({
        restaurantId: 'rest-grand-table',
        categoryId: formCategory,
        categoryName: catObj ? catObj.name : 'Course',
        name: formName,
        description: formDesc,
        price: formPrice,
        currency: '£',
        imageUrl: formImage,
        dietary: formDietary,
        isAvailable: true,
        prepTimeMinutes: 15
      });
    }

    setIsAddModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Delete this culinary item from the active menu?')) {
      restaurantStore.deleteMenuItem(id);
    }
  };

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-amber-400 font-semibold">
            Culinary Menu Engineering
          </span>
          <h1 className="text-2xl sm:text-3xl font-display font-medium text-neutral-100">
            Menu & Food Items
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Manage courses, prices, availability toggles, and dietary disclosures in real-time.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-3.5 py-2 bg-amber-400 hover:bg-amber-300 text-neutral-950 font-semibold text-xs rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Menu Item</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-xl bg-neutral-900 border border-neutral-800">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-neutral-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search dish by title or ingredients..."
            className="w-full bg-neutral-950 border border-neutral-700 pl-8 pr-3 py-1.5 rounded-lg text-xs text-neutral-200 placeholder:text-neutral-500 focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
          <button
            onClick={() => setSelectedCat('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
              selectedCat === 'all'
                ? 'bg-amber-400 text-neutral-950 font-semibold'
                : 'bg-neutral-950 text-neutral-400 hover:text-neutral-200'
            }`}
          >
            All Categories ({menuItems.length})
          </button>
          {categories.map(c => (
            <button
              key={c.id}
              onClick={() => setSelectedCat(c.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                selectedCat === c.id
                  ? 'bg-amber-400 text-neutral-950 font-semibold'
                  : 'bg-neutral-950 text-neutral-400 hover:text-neutral-200'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {/* Items Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredItems.map(item => (
          <div
            key={item.id}
            className={`p-4 rounded-2xl border transition-all flex flex-col justify-between space-y-3 ${
              item.isAvailable 
                ? 'bg-neutral-900/60 border-neutral-800 hover:border-neutral-700' 
                : 'bg-neutral-950 border-neutral-900 opacity-60'
            }`}
          >
            <div className="space-y-3">
              {/* Photo & Status */}
              <div className="relative h-36 rounded-xl overflow-hidden bg-neutral-800">
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-2 right-2">
                  <button
                    onClick={() => restaurantStore.toggleMenuItemAvailability(item.id)}
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold uppercase backdrop-blur-md cursor-pointer ${
                      item.isAvailable ? 'bg-emerald-950/80 text-emerald-300' : 'bg-red-950/80 text-red-300'
                    }`}
                  >
                    {item.isAvailable ? 'Active On Menu' : '86ed / Sold Out'}
                  </button>
                </div>
              </div>

              <div>
                <div className="text-[10px] text-amber-400 uppercase font-semibold tracking-wider">
                  {item.categoryName}
                </div>
                <div className="flex items-start justify-between gap-2 mt-0.5">
                  <h3 className="text-sm font-semibold text-neutral-100">{item.name}</h3>
                  <span className="font-mono text-amber-400 font-bold text-sm shrink-0">
                    {item.currency}{item.price}
                  </span>
                </div>
                <p className="text-xs text-neutral-400 line-clamp-2 mt-1">
                  {item.description}
                </p>
              </div>

              {/* Dietary flags */}
              <div className="flex flex-wrap gap-1 text-[10px]">
                {item.dietary.map((d, i) => (
                  <span key={i} className="px-1.5 py-0.5 rounded bg-neutral-950 border border-neutral-800 text-neutral-400 capitalize">
                    {d.replace('_', ' ')}
                  </span>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="pt-3 border-t border-neutral-800 flex items-center justify-between text-xs">
              <button
                onClick={() => restaurantStore.toggleMenuItemAvailability(item.id)}
                className="text-neutral-400 hover:text-neutral-200 flex items-center gap-1 cursor-pointer"
              >
                {item.isAvailable ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{item.isAvailable ? 'Disable' : 'Enable'}</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleOpenEdit(item)}
                  className="p-1.5 text-neutral-400 hover:text-amber-300 hover:bg-neutral-800 rounded transition-colors"
                  title="Edit Dish"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDelete(item.id)}
                  className="p-1.5 text-neutral-400 hover:text-red-400 hover:bg-neutral-800 rounded transition-colors"
                  title="Remove from Menu"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

          </div>
        ))}
      </div>

      {/* ADD / EDIT DISH MODAL */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title={editingItem ? 'Edit Culinary Creation' : 'Add New Menu Item'}
        subtitle="Manage dish descriptions, pricing, photography and dietary attributes."
        maxWidth="lg"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
                Dish Title *
              </label>
              <input
                type="text"
                required
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="e.g. Scottish Diver Scallops with Truffle"
                className="w-full bg-neutral-950 border border-neutral-700 px-3 py-2 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
                Course Category
              </label>
              <select
                value={formCategory}
                onChange={(e) => setFormCategory(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-700 px-3 py-2 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500"
              >
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
                Price (£ GBP) *
              </label>
              <input
                type="number"
                min={1}
                required
                value={formPrice}
                onChange={(e) => setFormPrice(Number(e.target.value))}
                className="w-full bg-neutral-950 border border-neutral-700 px-3 py-2 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500 font-mono"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
                Image URL
              </label>
              <input
                type="url"
                value={formImage}
                onChange={(e) => setFormImage(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-700 px-3 py-2 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500 font-mono"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
                Dish Description & Sourcing
              </label>
              <textarea
                rows={3}
                value={formDesc}
                onChange={(e) => setFormDesc(e.target.value)}
                placeholder="Ingredients, preparation technique, accompaniment..."
                className="w-full bg-neutral-950 border border-neutral-700 px-3 py-2 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider block mb-1">
                Dietary & Specialty Flags
              </label>
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'vegetarian', label: 'Vegetarian' },
                  { id: 'vegan', label: 'Plant-Based' },
                  { id: 'gluten_free', label: 'Gluten-Free' },
                  { id: 'halal', label: 'Halal Certified' },
                  { id: 'chef_signature', label: "Chef's Signature" }
                ].map(b => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => handleToggleDietary(b.id as any)}
                    className={`px-3 py-1 rounded text-xs transition-colors cursor-pointer ${
                      formDietary.includes(b.id as any)
                        ? 'bg-amber-400 text-neutral-950 font-bold'
                        : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-neutral-800 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="px-3 py-1.5 text-xs text-neutral-400 hover:text-neutral-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-amber-400 hover:bg-amber-300 text-neutral-950 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
            >
              {editingItem ? 'Save Modifications' : 'Create Dish'}
            </button>
          </div>
        </form>
      </Modal>

    </div>
  );
};
