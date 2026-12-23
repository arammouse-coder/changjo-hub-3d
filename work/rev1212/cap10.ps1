Set-Location 'c:\Users\LG\Desktop\창조산업허브\3d-space'
& .\tools\cap-batch.ps1 -Batches @('f1_stair,f1_stair_light,b1_stair_up,f1_bar','b1_hall,b1_door,b1_cave,b1_secret','b1_digital,f1_hall_w,f1_reserved,f1_reading','f1_digital,f1_table,f1_bar_diag,f1_barfront','f1_tables,f1_new2,f1_winrow,f1_window','f1_new1,b1_arrive,b1_north,b1_tunnel_in','b1_door_open,b1_hidden,b1_hidden_books,b1_new1','b1_cave_in,b1_entryB,b1_shop,b1_entry','f1_curation,b1_photo','b1_door_s1,b1_door_s2,b1_door_s3,b1_door_s4') *>> work\rev1212\cap10.log
& .\tools\cap-batch.ps1 -Batches @('overview','overview_f1') -W 1600 -H 900 *>> work\rev1212\cap10.log
'FINISHED' >> work\rev1212\cap10.log

