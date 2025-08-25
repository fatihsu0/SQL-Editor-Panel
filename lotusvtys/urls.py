"""
URL configuration for lotusvtys project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.2/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path
from panel.views import create_db, create_table, list_databases, set_active_db, execute_query, list_tables, get_table_columns, add_column, delete_db

urlpatterns = [
    path('create-db/', create_db, name='create_db'),
    path('delete-db/', delete_db, name='delete_db'),
    path('create-table/', create_table, name='create_table'),
    path('list-databases/', list_databases, name='list_databases'),
    path('set-active-db/', set_active_db, name='set_active_db'),
    path('execute-query/', execute_query, name='execute_query'),
    path('list-tables/', list_tables, name='list_tables'),
    path('get-table-columns/', get_table_columns, name='get_table_columns'),
    path('add-column/', add_column, name='add_column'),
    path('admin/', admin.site.urls),
]
