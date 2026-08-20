from flask import Flask, request, jsonify, session
from models.article import Article
from models.users import User
from models import db
from flask_cors import CORS





app = Flask(__name__) #Crear una instancia y la variable especial de python __name__, define el nombre del modulo actual

CORS(app, 
    origins=['http://localhost:3000'],
    allow_headers=['Content-Type', 'Authorization'],
    expose_headers=['Content-Type', 'Authorization'],
    methods=['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    supports_credentials=True) #Permite que el front pueda hacer peticiones al back, y el back pueda responder al front

#Clave secreta de nosotros
app.secret_key = 'copito770'


#Configuracon DB

app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///blog.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False



db.init_app(app)



with app.app_context():
    db.create_all()




#Definir una ruta
@app.route('/')
def home():
    return 'Hola, Flask'




#Registro Usuario
@app.route('/register', methods =['POST'])
def register_user():
    data = request.get_json()

    #Validacion
    if User.query.filter_by(email = data['email']).first() is not None:
        return jsonify({
            'error': 'El email ya esta registrado'
        }), 400
    
    new_user = User(username=data['username'], email=data['email'])
    new_user.set_password(data['password'])
    db.session.add(new_user)
    db.session.commit()
    return jsonify({
        'message': f'Usuario {new_user.username} Registrad con exito'
    }), 201



#Login de usuario
@app.route('/login', methods = ['POST'])
def login_user():
    data = request.get_json()
    user = User.query.filter_by(email=data['email']).first()

    if user and user.check_password(data['password']):
        session['user_id'] = user.id
        return jsonify(
            {'message': 'Inicio de session exitoso'}
        ), 200
    else:
        return jsonify({
            'error': 'Credenciales invalidas'
        }), 401



#Ruta para verificar si el uuario esta autenticado
@app.route("/check-auth", methods= ['GET'])
def check_auth():
    user_id = session.get('user_id')

    if user_id: 
        user = User.query.get(user_id)

        if user:
            return jsonify({
                'authenticated': True,
                'username': user.username,
                'userId': user.id
            }), 200

        else:
            return jsonify({
                'authenticated': False
            }), 401
        
    else:
        return  jsonify({
            'authenticated': False
        }), 401





#Ruta para cuando el usuario se quiera desloguear
@app.route('/logout', methods=['POST'])
def logout_user():
    session.pop('user_id', None)
    return jsonify({'message': 'Session cerrada exitosamente'})




#Listar articulos
@app.route('/articles', methods= ['GET'])
def get_article():
    articles = Article.query.all()

    return jsonify([{
        'id': article.id,
        'title': article.title,
        'content': article.content,
        'image_url': article.image_url,
        'author': article.author.username,
        'created_at': article.created_at.strftime('%Y-%m-%d'),
        'userId': article.user_id
    } for article in articles ])



#Ruta para crear un articulo
@app.route('/create-article', methods=['POST'])
def create_article():
    user_id = session.get('user_id')

    # Validar si el usuario está autenticado en la sesión
    if not user_id:
        return jsonify({'error': 'Debes iniciar sesión para publicar un artículo'}), 401

    data = request.get_json()
    
    new_article = Article(
        title=data['title'], 
        content=data['content'], 
        image_url=data['image_url'],
        user_id=user_id
    )

    db.session.add(new_article)
    db.session.commit()

    return jsonify({
        'id': new_article.id,
        'title': new_article.title,
        'content': new_article.content,
        'image_url': new_article.image_url,
        'author': new_article.author.username
    }), 201




#Actualizar articulo
@app.route('/articles/<int:id>', methods=['PUT'])
def update_article(id):
    article = Article.query.get_or_404(id)
    data = request.get_json()
    article.title = data['title']
    article.content = data['content']
    article.image_url = data['image_url']
    db.session.commit()

    return jsonify({
        'id': article.id,
        'title': article.title,
        'content': article.content,
        'image_url': article.image_url
    })




#Ruta para favoritos
@app.route('/favorites/<int:article_id>', methods=['POST'])
def toggle_favorite(article_id):
    data = request.get_json()
    is_favorite = data.get('isFavorite')

    article = Article.query.get_or_404(article_id)
    article.is_favorite = is_favorite

    db.session.commit()

    return jsonify({
        'message': 'Estado de favorito actualizado'
    }), 201




#Ruta para listar por favoritos
@app.route('/favorites', methods=['GET'])
def get_favorites():
    user_id = session.get('user_id')
     # Validar si el usuario está autenticado en la sesión
    if not user_id:
        return jsonify({'error': 'Debes iniciar sesión para publicar un artículo'}), 401

    #Obtener y filtar articulos del usuario autenticado
    favorites_articles = Article.query.filter_by(user_id = user_id, is_favorite=True).all()

    #Crear lista de los articulos
    articles_list =[
        {
            'id': article.id,
            'title': article.title,
            'content': article.content,
            'image_url': article.image_url,
            'created_at': article.created_at,
            'is_favorite': article.is_favorite

        } for article in favorites_articles
    ]

    return jsonify(articles_list), 200






#Eliminar articulo
@app.route('/articles/<int:id>', methods=['DELETE'])
def delete_article(id):
    if 'user_id' not in session:
        return jsonify({'message': 'No autorizado'}), 401
    
    article = Article.query.get_or_404(id)

    if article.user_id != session['user_id']:
        return jsonify({'message': 'No autorizado para eliminar este articulo'}), 403

    try: 
        db.session.delete(article)
        db.session.commit()
        return jsonify ({'message': f'Articulo Eliminado con exito. Se elimino {article.title}'})
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': 'Error al eliminar el articulo', 'error': str(e)}), 500



#Ruta para articulo especifico
@app.route('/article/<int:article_id>', methods=['GET'])
def view_article(article_id):

    article = Article.query.get_or_404(article_id)

    return jsonify({
        'id': article.id,
        'title': article.title,
        'content': article.content,
        'image_url': article.image_url
    })















#Nos indica que la funcion solo se va a ejecutar en este archivo, si se llega a importar no se va a ejecutar
if __name__ == '__main__':
    app.run(debug=True) #Para que se recargue automaticamente
