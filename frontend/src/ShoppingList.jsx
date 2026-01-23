import {
  Container,
  Typography,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Button,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';

function ShoppingList({ shoppingList, setShoppingList }) {
  const handleDeleteItem = (itemToDelete) => {
    setShoppingList(shoppingList.filter(item => item !== itemToDelete));
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(shoppingList.join('\n'));
  };

  return (
    <Container>
      <Typography variant="h4" gutterBottom>
        Shopping List
      </Typography>
      {shoppingList.length > 0 ? (
        <>
          <List>
            {shoppingList.map((item, index) => (
              <ListItem key={index} secondaryAction={
                <IconButton edge="end" aria-label="delete" onClick={() => handleDeleteItem(item)}>
                  <DeleteIcon />
                </IconButton>
              }>
                <ListItemText primary={item} />
              </ListItem>
            ))}
          </List>
          <Button variant="contained" onClick={copyToClipboard} sx={{ mt: 2 }}>
            Copy to Clipboard
          </Button>
        </>
      ) : (
        <Typography variant="body1">Your shopping list is empty.</Typography>
      )}
    </Container>
  );
}

export default ShoppingList;
