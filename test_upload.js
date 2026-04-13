const fs = require('fs');
const uri = "file:///dummy.jpg";
const formData = new FormData();
formData.append("image", {
  uri: uri,
  name: "photo.jpg",
  type: "image/jpeg",
});
formData.append("include_transparent_image", "true");
console.log(formData);
