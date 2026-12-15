#include "../cab.h"
#include <assert.h>
#include <stdio.h>
int main(void){
 Pose p={0};
 float x,y;
 for(int h=-5;h<=5;h++)for(int t=-3;t<=3;t++)for(int r=-3;r<=3;r++){
  p.heading=h*.09f;p.pitch=t*.0625f;p.roll=r*.05f;
  Basis m=axes(p);
  assert(project(m,ray(m,220,-80,600),600,&x,&y));
  assert(fabsf(x-220)<.001f&&fabsf(y+80)<.001f);
 }
 Vec a={0},b={.15f,0,0},f={0,0,-1},out;
 Pose zero={0};
 assert(triangulate(a,f,b,ray(axes(zero),-150,0,700),&out));
 assert(fabsf(out.z+.7f)<.0001f);
 assert(!triangulate(a,f,b,f,&out));
 assert(!project(axes(zero),(Vec){0,0,1},700,&x,&y));
 assert(project(axes((Pose){.heading=.125f}),f,700,&x,&y)&&fabsf(x-700)<.001f);
 puts("539 projection round trips, yaw, depth and rejection OK");
}
