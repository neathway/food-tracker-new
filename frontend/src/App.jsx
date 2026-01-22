import { useState, useEffect } from 'react';
import './App.css';
import Recipes from './Recipes';
import Gemini from './Gemini';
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
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';

function App() {
  const [inventory, setInventory] = useState([]);
  const [newItem, setNewItem] = useState({ name: '', quantity: '', location: '' });
  const [view, setView] = useState('inventory'); // 'inventory', 'recipes', or 'gemini'
  const [recipes, setRecipes] = useState([]);
  const [suggestedRecipes, setSuggestedRecipes] = useState([]);

  useEffect(() => {
    fetch('https://era-uncongenial-fluently.ngrok-free.dev/inventory')
      .then(response => response.json())
      .then(data => setInventory(data));
    fetch('https://era-uncongenial-fluently.ngrok-free.dev/recipes')
      .then(response => response.json())
      .then(data => setRecipes(data));
  }, []);

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setNewItem({ ...newItem, [name]: value });
  };

  const handleAddItem = (event) => {
    event.preventDefault();
    fetch('https://era-uncongenial-fluently.ngrok-free.dev/inventory', {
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
  };

  const handleEditItem = (id) => {
    console.log('Editing item with id:', id);
  };

  const handleDeleteItem = (id) => {
    fetch(`https://era-uncongenial-fluently.ngrok-free.dev/inventory/${id}`, {
      method: 'DELETE',
    })
      .then(() => {
        setInventory(inventory.filter(item => item.id !== id));
      });
  };

  const whatCanIMake = () => {
    const inventoryNames = inventory.map(item => item.name.toLowerCase());
    const suggestions = recipes.filter(recipe =>
      recipe.ingredients.every(ingredient =>
        inventoryNames.includes(ingredient.toLowerCase())
      )
    );
    setSuggestedRecipes(suggestions);
  };

  const renderView = () => {
    switch (view) {
      case 'inventory':
        return (
          <Container>
            <Typography variant="h4" gutterBottom>
              Inventory
            </Typography>
            <List>
              {inventory.map(item => (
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
              Add New Item
            </Typography>
            <form onSubmit={handleAddItem}>
              <Grid container spacing={2}>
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
                  <TextField
                    fullWidth
                    label="Location"
                    name="location"
                    value={newItem.location}
                    onChange={handleInputChange}
                  />
                </Grid>
                <Grid item xs={12}>
                  <Button type="submit" variant="contained">Add Item</Button>
                </Grid>
              </Grid>
            </form>
          </Container>
        );
      case 'recipes':
        return <Recipes />;
      case 'gemini':
        return <Gemini />;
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
        </Toolbar>
      </AppBar>
      <Container sx={{ mt: 4 }}>
        <Button variant="contained" onClick={whatCanIMake} sx={{ mb: 2 }}>What can I make?</Button>
        {suggestedRecipes.length > 0 && (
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
        )}
        {renderView()}
      </Container>
    </div>
  );
}

export default App;