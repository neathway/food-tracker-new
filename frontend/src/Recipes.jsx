import { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  List,
  ListItem,
  ListItemText,
  IconButton,
  TextField,
  Button,
  Grid,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';

function Recipes() {
  const [recipes, setRecipes] = useState([]);
  const [newRecipe, setNewRecipe] = useState({ name: '', ingredients: '', instructions: '' });
  const [shoppingList, setShoppingList] = useState([]);
  const [inventory, setInventory] = useState([]);

  useEffect(() => {
    fetch('https://era-uncongenial-fluently.ngrok-free.dev/recipes')
      .then(response => response.json())
      .then(data => setRecipes(data));

    fetch('https://era-uncongenial-fluently.ngrok-free.dev/inventory')
      .then(response => response.json())
      .then(data => setInventory(data));
  }, []);

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setNewRecipe({ ...newRecipe, [name]: value });
  };

  const handleAddRecipe = (event) => {
    event.preventDefault();
    const ingredientsArray = newRecipe.ingredients.split(',').map(item => item.trim());
    const recipeToAdd = { ...newRecipe, ingredients: ingredientsArray };

    fetch('https://era-uncongenial-fluently.ngrok-free.dev/recipes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(recipeToAdd),
    })
      .then(response => response.json())
      .then(data => {
        setRecipes([...recipes, data]);
        setNewRecipe({ name: '', ingredients: '', instructions: '' });
      });
  };

  const handleEditRecipe = (id) => {
    console.log('Editing recipe with id:', id);
  };

  const handleDeleteRecipe = (id) => {
    fetch(`https://era-uncongenial-fluently.ngrok-free.dev/recipes/${id}`, {
      method: 'DELETE',
    })
      .then(() => {
        setRecipes(recipes.filter(recipe => recipe.id !== id));
      });
  };

  const generateShoppingList = (recipeIngredients) => {
    const inventoryNames = inventory.map(item => item.name.toLowerCase());
    const missingIngredients = recipeIngredients.filter(
      ingredient => !inventoryNames.includes(ingredient.toLowerCase())
    );
    setShoppingList(missingIngredients);
  };

  return (
    <Container>
      <Typography variant="h4" gutterBottom>
        Recipes
      </Typography>
      <List>
        {recipes.map(recipe => (
          <ListItem key={recipe.id} secondaryAction={
            <>
              <IconButton edge="end" aria-label="edit" onClick={() => handleEditRecipe(recipe.id)}>
                <EditIcon />
              </IconButton>
              <IconButton edge="end" aria-label="delete" onClick={() => handleDeleteRecipe(recipe.id)}>
                <DeleteIcon />
              </IconButton>
              <IconButton edge="end" aria-label="shopping-list" onClick={() => generateShoppingList(recipe.ingredients)}>
                <ShoppingCartIcon />
              </IconButton>
            </>
          }>
            <ListItemText
              primary={recipe.name}
              secondary={
                <>
                  <Typography component="span" variant="body2" color="text.primary">
                    Ingredients: {Array.isArray(recipe.ingredients) ? recipe.ingredients.join(', ') : ''}
                  </Typography>
                  <br />
                  {recipe.instructions}
                </>
              }
            />
          </ListItem>
        ))}
      </List>
      {shoppingList.length > 0 && (
        <div>
          <Typography variant="h5" gutterBottom>
            Shopping List
          </Typography>
          <List>
            {shoppingList.map((item, index) => (
              <ListItem key={index}>
                <ListItemText primary={item} />
              </ListItem>
            ))}
          </List>
        </div>
      )}
      <Typography variant="h5" gutterBottom>
        Add New Recipe
      </Typography>
      <form onSubmit={handleAddRecipe}>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Name"
              name="name"
              value={newRecipe.name}
              onChange={handleInputChange}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Ingredients (comma-separated)"
              name="ingredients"
              value={newRecipe.ingredients}
              onChange={handleInputChange}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Instructions"
              name="instructions"
              multiline
              rows={4}
              value={newRecipe.instructions}
              onChange={handleInputChange}
            />
          </Grid>
          <Grid item xs={12}>
            <Button type="submit" variant="contained">Add Recipe</Button>
          </Grid>
        </Grid>
      </form>
    </Container>
  );
}

export default Recipes;
