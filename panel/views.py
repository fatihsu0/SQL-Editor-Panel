from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.shortcuts import render
import psycopg2
import json

DB_USER = 'vagrant'
DB_PASSWORD = 'vagrant'
DB_HOST = 'localhost'
DB_PORT = '5433'


# Removed index view - using React frontend instead


def get_db_connection(db_name='postgres'):
    try:
        conn = psycopg2.connect(
            host=DB_HOST,
            database=db_name,
            user=DB_USER,
            password=DB_PASSWORD,
            port=DB_PORT
        )
        conn.autocommit = True
        return conn
    except psycopg2.OperationalError as e:
        raise Exception(f"Veritabanı bağlantısı başarısız: {str(e)}")
    except Exception as e:
        raise Exception(f"Bağlantı hatası: {str(e)}")


@csrf_exempt
def create_db(request):
    if request.method == 'POST':
        if request.content_type == 'application/json':
            data = json.loads(request.body)
            db_name = data.get('db_name')
        else:
            db_name = request.POST.get('db_name')
        
        if not db_name:
            return JsonResponse({'status': 'error', 'message': 'Veritabanı adı gerekli'})
        
        try:
            conn = get_db_connection('postgres')
            cursor = conn.cursor()
            
            cursor.execute("SELECT 1 FROM pg_database WHERE datname = %s", (db_name,))
            if cursor.fetchone():
                cursor.close()
                conn.close()
                return JsonResponse({'status': 'error', 'message': f'"{db_name}" veritabanı zaten mevcut'})
            
            cursor.execute(f"CREATE DATABASE \"{db_name}\"")
            cursor.close()
            conn.close()
            
            return JsonResponse({'status': 'success', 'message': f'"{db_name}" veritabanı başarıyla oluşturuldu'})
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': f'Hata: {str(e)}'})


@csrf_exempt
def delete_db(request):
    if request.method == 'POST':
        if request.content_type == 'application/json':
            data = json.loads(request.body)
            db_name = data.get('db_name')
        else:
            db_name = request.POST.get('db_name')
        
        if not db_name:
            return JsonResponse({'status': 'error', 'message': 'Veritabanı adı gerekli'})
        
        try:
            active_db = request.session.get('active_db', 'lotusdb')
            if db_name == active_db:
                return JsonResponse({
                    'status': 'error', 
                    'message': f'"{db_name}" şu anda aktif. Önce başka bir veritabanına geçin.'
                })
            
            conn = get_db_connection('postgres')
            cursor = conn.cursor()
            
            cursor.execute("SELECT 1 FROM pg_database WHERE datname = %s", (db_name,))
            if not cursor.fetchone():
                cursor.close()
                conn.close()
                return JsonResponse({
                    'status': 'error', 
                    'message': f'"{db_name}" veritabanı mevcut değil'
                })
            
            cursor.execute("""
                SELECT pg_terminate_backend(pid)
                FROM pg_stat_activity
                WHERE datname = %s AND pid <> pg_backend_pid();
            """, (db_name,))
            
            cursor.execute(f"DROP DATABASE \"{db_name}\"")
            cursor.close()
            conn.close()
            
            return JsonResponse({
                'status': 'success', 
                'message': f'"{db_name}" veritabanı başarıyla silindi'
            })
        except Exception as e:
            return JsonResponse({
                'status': 'error', 
                'message': f'Hata: {str(e)}'
            })


@csrf_exempt
def create_table(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body) if request.content_type == 'application/json' else request.POST
            table_name = data.get('table_name', '')
            columns = data.get('columns', [])

            if not table_name or not columns:
                return JsonResponse({'status': 'error', 'message': 'Tablo adı ve sütunlar gerekli'})

            db_name = request.session.get('active_db', 'lotusdb')
            conn = get_db_connection(db_name)
            cursor = conn.cursor()
            
            cursor.execute("""
                SELECT EXISTS (
                    SELECT FROM information_schema.tables 
                    WHERE table_schema = 'public' 
                    AND table_name = %s
                );
            """, (table_name,))
            
            if cursor.fetchone()[0]:
                cursor.close()
                conn.close()
                return JsonResponse({'status': 'error', 'message': f'"{table_name}" tablosu zaten mevcut'})
            
            columns_sql = ", ".join([f'"{col["name"]}" {col["type"]}' for col in columns])
            cursor.execute(f'CREATE TABLE "{table_name}" ({columns_sql});')
            cursor.close()
            conn.close()
            
            return JsonResponse({'status': 'success', 'message': f'"{table_name}" tablosu başarıyla oluşturuldu'})
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)})
    return JsonResponse({'status': 'error', 'message': 'Geçersiz istek yöntemi'})


@csrf_exempt
def add_column(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body) if request.content_type == 'application/json' else request.POST
            table_name = data.get('table_name', '')
            column_name = data.get('column_name', '')
            column_type = data.get('column_type', '')

            if not table_name or not column_name or not column_type:
                return JsonResponse({'status': 'error', 'message': 'Tablo adı, sütun adı ve sütun tipi gerekli'})

            db_name = request.session.get('active_db', 'lotusdb')
            conn = get_db_connection(db_name)
            cursor = conn.cursor()
            
            cursor.execute("""
                SELECT EXISTS (
                    SELECT FROM information_schema.columns 
                    WHERE table_schema = 'public' 
                    AND table_name = %s 
                    AND column_name = %s
                );
            """, (table_name, column_name))
            
            if cursor.fetchone()[0]:
                cursor.close()
                conn.close()
                return JsonResponse({'status': 'error', 'message': f'"{column_name}" sütunu "{table_name}" tablosunda zaten mevcut'})
            
            cursor.execute(f'ALTER TABLE "{table_name}" ADD COLUMN "{column_name}" {column_type};')
            cursor.close()
            conn.close()
            
            return JsonResponse({'status': 'success', 'message': f'"{column_name}" sütunu "{table_name}" tablosuna eklendi'})
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)})
    return JsonResponse({'status': 'error', 'message': 'Geçersiz istek yöntemi'})


@csrf_exempt
def list_databases(request):
    if request.method == 'GET':
        try:
            conn = get_db_connection('postgres')
            cursor = conn.cursor()
            cursor.execute("""
                SELECT datname 
                FROM pg_database 
                WHERE datistemplate = false 
                AND datname NOT IN ('postgres', 'template0', 'template1')
                ORDER BY datname;
            """)
            databases = [row[0] for row in cursor.fetchall()]
            cursor.close()
            conn.close()
            return JsonResponse({'databases': databases})
        except Exception as e:
            return JsonResponse({'error': str(e)})


@csrf_exempt
def set_active_db(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body) if request.content_type == 'application/json' else request.POST
            db_name = data.get('db_name')
            
            if not db_name:
                return JsonResponse({'status': 'error', 'message': 'Veritabanı adı gerekli'})
            
            conn = get_db_connection('postgres')
            cursor = conn.cursor()
            cursor.execute("SELECT 1 FROM pg_database WHERE datname = %s", (db_name,))
            if not cursor.fetchone():
                cursor.close()
                conn.close()
                return JsonResponse({'status': 'error', 'message': f'"{db_name}" veritabanı mevcut değil'})
            cursor.close()
            conn.close()
            
            request.session['active_db'] = db_name
            return JsonResponse({'status': 'ok', 'message': f'Aktif veritabanı "{db_name}" olarak ayarlandı'})
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)})
    return JsonResponse({'status': 'error', 'message': 'Geçersiz istek'})


@csrf_exempt
def execute_query(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body) if request.content_type == 'application/json' else request.POST
            sql = data.get('query')
            db_name = request.session.get('active_db', 'lotusdb')
            
            if not sql:
                return JsonResponse({'error': 'Sorgu gerekli'})
                
            conn = get_db_connection(db_name)
            cursor = conn.cursor()
            cursor.execute(sql)
            
            if cursor.description:
                rows = cursor.fetchall()
                columns = [desc[0] for desc in cursor.description]
                data = [dict(zip(columns, row)) for row in rows]
            else:
                conn.commit()
                data = [{'status': 'Sorgu başarıyla çalıştırıldı'}]
            
            cursor.close()
            conn.close()
            return JsonResponse({'results': data})
        except Exception as e:
            return JsonResponse({'error': str(e)})


@csrf_exempt
def list_tables(request):
    if request.method == 'GET':
        db_name = request.session.get('active_db', 'lotusdb')
        try:
            conn = get_db_connection(db_name)
            cursor = conn.cursor()
            cursor.execute("""
                SELECT table_name 
                FROM information_schema.tables 
                WHERE table_schema = 'public'
                AND table_type = 'BASE TABLE'
                ORDER BY table_name;
            """)
            tables = [row[0] for row in cursor.fetchall()]
            cursor.close()
            conn.close()
            return JsonResponse({'tables': tables})
        except Exception as e:
            return JsonResponse({'error': str(e)})


@csrf_exempt
def get_table_columns(request):
    if request.method == 'GET':
        table_name = request.GET.get('table_name')
        db_name = request.session.get('active_db', 'lotusdb')
        
        if not table_name:
            return JsonResponse({'error': 'Tablo adı gerekli'})
            
        try:
            conn = get_db_connection(db_name)
            cursor = conn.cursor()
            
            cursor.execute("""
                SELECT EXISTS (
                    SELECT FROM information_schema.tables 
                    WHERE table_schema = 'public' 
                    AND table_name = %s
                );
            """, (table_name,))
            
            table_exists = cursor.fetchone()[0]
            
            if not table_exists:
                cursor.close()
                conn.close()
                return JsonResponse({'error': f'"{table_name}" tablosu mevcut değil'})
            
            cursor.execute("""
                SELECT column_name, data_type, is_nullable, column_default
                FROM information_schema.columns 
                WHERE table_name = %s AND table_schema = 'public'
                ORDER BY ordinal_position;
            """, (table_name,))
            
            columns = []
            for row in cursor.fetchall():
                columns.append({
                    'name': row[0],
                    'type': row[1],
                    'nullable': row[2] == 'YES',
                    'default': row[3]
                })
            
            cursor.close()
            conn.close()
            return JsonResponse({'columns': columns})
        except Exception as e:
            return JsonResponse({'error': str(e)})
