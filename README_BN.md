# Architect Portfolio, ব্যবহারের নিয়ম

## ১. PyCharm-এ চালানো
1. Zip file extract করে folder-টা PyCharm-এ `File > Open` দিয়ে খুলুন।
2. Terminal খুলে নিচের command দিন (একবারই লাগবে):
   `pip install -r requirements.txt`
3. `admin.py` file-এ right click করে **Run 'admin'** দিন (অথবা terminal-এ `python admin.py`)।
4. Browser নিজে থেকে `http://127.0.0.1:5000/admin/` খুলবে। Website-এর preview দেখতে `http://127.0.0.1:5000/` খুলুন।

## ২. Admin panel দিয়ে যা যা করা যাবে
- **Profile**: নাম, university, email, phone, LinkedIn, Instagram link, bio, education, software list, award, portrait photo। এখন সব জায়গায় placeholder আছে (`Your Name`, `name@example.com`), এখান থেকে বদলে নিন।
- **Add project**: title, year, semester, type, location, description, ব্যবহার করা software, cover image এবং gallery image (plan, section, render, model photo) upload করুন।
- **Edit / Delete**: আগের project বদলানো, ছবি সরানো বা project মুছে ফেলা যাবে।
- Project-গুলো আপনার দেওয়া **year** অনুযায়ী নিজে নিজেই group হয়ে যাবে।
- তিনটা sample project (`Courtyard House`, `Neighbourhood Library`, `Community Clinic`) আছে। আসল project যোগ করার পর এগুলো Delete করে দিন।
- Upload করা ছবি নিজে থেকে ২০০০px-এর মধ্যে resize হয়, তাই site হালকা থাকে।

## ৩. CV
Website-এর **CV** page আপনার profile আর project থেকে নিজে নিজে তৈরি হয়। **Save as PDF** button চাপুন, print window-তে Destination হিসেবে `Save as PDF` বেছে নিন।

## ৪. GitHub-এ live করা (free)
Admin panel শুধু আপনার computer-এ চলে। GitHub Pages শুধু `docs` folder দেখায়।
1. GitHub-এ নতুন repository বানান (যেমন `portfolio`)।
2. পুরো project folder-টা সেই repository-তে upload করুন (GitHub Desktop, অথবা web-এ `Add file > Upload files`)।
3. Repository-র `Settings > Pages`-এ গিয়ে **Branch: main** এবং **Folder: /docs** বেছে `Save` দিন।
4. ১-২ মিনিট পর `https://USERNAME.github.io/portfolio/` link-এ site live হবে।

নতুন project যোগ করার পর আবার GitHub-এ push বা upload করলে live site update হবে।

## ৫. Folder কাঠামো
- `admin.py`: local admin panel
- `docs/`: আসল website (HTML, CSS, JS, ছবি)
- `docs/data/data.js`: profile ও project-এর সব তথ্য (চাইলে হাতেও edit করা যায়)
- `docs/css/style.css`: রং ও design বদলাতে চাইলে এখানে `:root` এর রংগুলো বদলান
