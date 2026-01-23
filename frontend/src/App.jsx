import { useState, useEffect } from 'react';
import './App.css';
import Recipes from './Recipes';
import Gemini from './Gemini';
import ShoppingList from './ShoppingList';
import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  Button,
  Grid,
  List,
  ListItem,
  ListItemText,
  IconButton,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';

function App() {
  const [inventory, setInventory] = useState([]);
  const [newItem, setNewItem] = useState({ name: '', quantity: '', location: '' });
  const [editingItem, setEditingItem] = useState(null); // New state for editing
  const [view, setView] = useState('inventory'); // 'inventory', 'recipes', 'gemini', or 'shopping-list'
  const [recipes, setRecipes] = useState([]);
  const [suggestedRecipes, setSuggestedRecipes] = useState([]);
  const [shoppingList, setShoppingList] = useState([]);
  const [filterLocation, setFilterLocation] = useState('all'); // New state for filtering
  const locations = ["all", "upstairs freezer", "downstairs freezer", "fridge", "pantry", "kitchen"];

  useEffect(() => {
    fetch('https://food-tracker-new.onrender.com/inventory')
      .then(response => response.json())
      .then(data => setInventory(data));
    fetch('https://food-tracker-new.onrender.com/recipes')
      .then(response => response.json())
      .then(data => setRecipes(data));
  }, []);

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setNewItem({ ...newItem, [name]: value });
  };

  const handleAddItem = (event) => {
    event.preventDefault();
    if (editingItem) {
      // Update existing item
      fetch(`https://food-tracker-new.onrender.com/inventory/${editingItem.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newItem),
      })
        .then(response => response.json())
        .then(data => {
          setInventory(inventory.map(item => (item.id === editingItem.id ? data : item)));
          setNewItem({ name: '', quantity: '', location: '' });
          setEditingItem(null);
        });
    } else {
      // Add new item
      fetch('https://food-tracker-new.onrender.com/inventory', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newItem),
      })
        .then(response => response.json())
        .then(data => {
          setInventory([...inventory, data]);
          setNewItem({ name: '', quantity: '', location: '' });
        });
    }
  };

  const handleEditItem = (id) => {
    const itemToEdit = inventory.find(item => item.id === id);
    setNewItem({ name: itemToEdit.name, quantity: itemToEdit.quantity, location: itemToEdit.location });
    setEditingItem(itemToEdit);
  };

  const handleCancelEdit = () => {
    setNewItem({ name: '', quantity: '', location: '' });
    setEditingItem(null);
  };

  const handleDeleteItem = (id) => {
    fetch(`https://food-tracker-new.onrender.com/inventory/${id}`, {
      method: 'DELETE',
    })
      .then(() => {
        setInventory(inventory.filter(item => item.id !== id));
      });
  };

  const whatCanIMake = () => {
    console.log('Current Inventory:', inventory);
    console.log('All Recipes:', recipes);
    const inventoryNames = inventory.map(item => item.name.toLowerCase());
    const suggestions = recipes.filter(recipe =>
      recipe.ingredients.every(ingredient =>
        inventoryNames.includes(ingredient.toLowerCase())
      )
    );
    console.log('Suggested Recipes:', suggestions);
    setSuggestedRecipes(suggestions);
  };

  const generateShoppingList = (recipeIngredients) => {
    const inventoryNames = inventory.map(item => item.name.toLowerCase());
    const missingIngredients = recipeIngredients.filter(
      ingredient => !inventoryNames.includes(ingredient.toLowerCase())
    );
    setShoppingList(missingIngredients);
  };

  const handleFilterChange = (event) => {
    setFilterLocation(event.target.value);
  };


  const [upc, setUpc] = useState('');

  const handleUpcChange = (event) => {
    setUpc(event.target.value);
  };

  const handleUpcLookup = () => {
    fetch(`https://food-tracker-new.onrender.com/lookup-upc/${upc}`)
      .then(response => response.json())
      .then(data => {
        if (data.name) {
          setNewItem({ ...newItem, name: data.name });
        }
      });
  };

  const filteredInventory = filterLocation === 'all'
    ? inventory
    : inventory.filter(item => item.location === filterLocation);

  const renderView = () => {
    switch (view) {
      case 'inventory':
        return (
          <Container>
            <Typography variant="h4" gutterBottom>
              Inventory
            </Typography>
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Filter by Location</InputLabel>
              <Select
                value={filterLocation}
                onChange={handleFilterChange}
                label="Filter by Location"
              >
                {locations.map(location => (
                  <MenuItem key={location} value={location}>{location}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <List>
              {filteredInventory.map(item => (
                <ListItem key={item.id} secondaryAction={
                  <>
                    <IconButton edge="end" aria-label="edit" onClick={() => handleEditItem(item.id)}>
                      <EditIcon />
                    </IconButton>
                    <IconButton edge="end" aria-label="delete" onClick={() => handleDeleteItem(item.id)}>
                      <DeleteIcon />
                    </IconButton>
                  </>
                }>
                  <ListItemText primary={item.name} secondary={`Quantity: ${item.quantity} | Location: ${item.location}`} />
                </ListItem>
              ))}
            </List>
            <Typography variant="h5" gutterBottom>
              {editingItem ? 'Edit Item' : 'Add New Item'}
            </Typography>
            <form onSubmit={handleAddItem}>
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="UPC"
                    name="upc"
                    value={upc}
                    onChange={handleUpcChange}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Button variant="contained" onClick={handleUpcLookup}>Lookup</Button>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="Name"
                    name="name"
                    value={newItem.name}
                    onChange={handleInputChange}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="Quantity"
                    name="quantity"
                    type="number"
                    value={newItem.quantity}
                    onChange={handleInputChange}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <FormControl fullWidth>
                    <InputLabel>Location</InputLabel>
                    <Select
                      name="location"
                      value={newItem.location}
                      onChange={handleInputChange}
                    >
                      {locations.map(location => (
                        <MenuItem key={location} value={location}>{location}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12}>
                  <Button type="submit" variant="contained">{editingItem ? 'Update Item' : 'Add Item'}</Button>
                  {editingItem && (
                    <Button variant="outlined" onClick={handleCancelEdit} sx={{ ml: 2 }}>Cancel</Button>
                  )}
                </Grid>
              </Grid>
            </form>
          </Container>
        );
      case 'recipes':
        return <Recipes generateShoppingList={generateShoppingList} />;
      case 'gemini':
        return <Gemini />;
      case 'shopping-list':
        return <ShoppingList shoppingList={shoppingList} setShoppingList={setShoppingList} />;
      default:
        return null;
    }
  };

  return (
    <div>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Food Tracker
          </Typography>
          <Button color="inherit" onClick={() => setView('inventory')}>Inventory</Button>
          <Button color="inherit" onClick={() => setView('recipes')}>Recipes</Button>
          <Button color="inherit" onClick={() => setView('gemini')}>Gemini</Button>
          <Button color="inherit" onClick={() => setView('shopping-list')}>Shopping List</Button>
        </Toolbar>
      </AppBar>
      <Container sx={{ mt: 4 }}>
        <Button variant="contained" onClick={whatCanIMake} sx={{ mb: 2 }}>What can I make?</Button>
        {suggestedRecipes.length > 0 ? (
          <div>
            <Typography variant="h5" gutterBottom>
              Suggested Recipes
            </Typography>
            <List>
              {suggestedRecipes.map(recipe => (
                <ListItem key={recipe.id}>
                  <ListItemText primary={recipe.name} />
                </ListItem>
              ))}
            </List>
          </div>
        ) : (
          <Typography variant="body1">Click "What can I make?" to see suggested recipes based on your inventory.</Typography>
        )}
        {renderView()}
      </Container>
    </div>
  );
}

export default App;