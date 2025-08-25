Vagrant.configure("2") do |config|
  config.vm.box = "ubuntu/focal64"
  config.vm.hostname = "lotus-vm"

  config.vm.network "forwarded_port", guest: 5433, host: 5433
  config.vm.network "forwarded_port", guest: 8000, host: 8000

  config.vm.provision "shell", inline: <<-SHELL
    sudo apt-get update
    sudo apt-get install -y postgresql postgresql-contrib

    # Kullanıcı oluştur
    sudo -u postgres psql -c "CREATE USER vagrant WITH PASSWORD 'vagrant';"
    sudo -u postgres psql -c "ALTER USER vagrant WITH SUPERUSER;"

    # Veritabanı oluştur
    sudo -u postgres createdb -O vagrant lotusdb

    # PostgreSQL yapılandırması: dış bağlantılara izin
    sudo sed -i "s/#listen_addresses = 'localhost'/listen_addresses = '*'/g" /etc/postgresql/*/main/postgresql.conf
    echo "host all all all md5" | sudo tee -a /etc/postgresql/*/main/pg_hba.conf

    # Servisi yeniden başlat
    sudo systemctl restart postgresql
  SHELL
end
