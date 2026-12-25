
#ifndef CONFIG_H
#define CONFIG_H


struct config_s
{
	char* ssid;
	char* password;
	char* server_ip;
	int server_port;
};
typedef struct config_s config_t;

// Identifiants Wi-Fi : wifi_secrets.h, a cote de ce fichier, propre a chaque PC et
// jamais publie (ignore par git et par la synchronisation). S'il manque, les valeurs
// generiques de wifi_secrets.example.h : copier ce modele en wifi_secrets.h et le remplir.
#if __has_include("wifi_secrets.h")
#include "wifi_secrets.h"
#else
#include "wifi_secrets.example.h"
#endif

const size_t num_configs = 1;

const config_t configs[num_configs] = {
	{
		WIFI_SSID,
		WIFI_PASS,
		"192.168.1.71",
		4040
	}
};

#endif