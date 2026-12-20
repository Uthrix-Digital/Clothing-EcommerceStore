'use client';

import { useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useToast } from '@/hooks/use-toast';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent } from '@/components/ui/card';
import { bestSellersSettingsSchema } from '@/features/best-sellers/schemas';
import { BestSellersSettings } from '@/features/best-sellers/types';
import { BEST_SELLERS_LIMITS } from '@/features/best-sellers/constants';
import { saveBestSellersSettings } from '@/features/best-sellers/actions';

type SettingsInput = z.input<typeof bestSellersSettingsSchema>;

// Switch on/off, title, automatic fill, size and speed of the home page's
// best sellers rail
const BestSellersSettingsForm = ({
  settings,
}: {
  settings: BestSellersSettings;
}) => {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const form = useForm<SettingsInput>({
    resolver: zodResolver(bestSellersSettingsSchema),
    defaultValues: settings,
  });

  const onSubmit = (data: SettingsInput) =>
    startTransition(async () => {
      const res = await saveBestSellersSettings(data);
      toast({
        variant: res.success ? 'default' : 'destructive',
        description: res.message,
      });
      if (res.success) form.reset(data);
    });

  const switchRow = (
    name: 'isActive' | 'autoFill',
    label: string,
    description: string
  ) => (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem className='flex items-start justify-between gap-6 space-y-0'>
          <div className='space-y-1'>
            <FormLabel>{label}</FormLabel>
            <FormDescription>{description}</FormDescription>
          </div>
          <FormControl>
            <Switch checked={field.value} onCheckedChange={field.onChange} />
          </FormControl>
        </FormItem>
      )}
    />
  );

  const numberField = (
    name: 'maxProducts' | 'salesDays' | 'autoplaySeconds',
    label: string,
    description: string
  ) => (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Input
              type='number'
              inputMode='numeric'
              min={BEST_SELLERS_LIMITS[name].min}
              max={BEST_SELLERS_LIMITS[name].max}
              {...field}
              value={String(field.value ?? '')}
            />
          </FormControl>
          <FormDescription>{description}</FormDescription>
          <FormMessage />
        </FormItem>
      )}
    />
  );

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <Card>
          <CardContent className='space-y-6 pt-6'>
            {switchRow(
              'isActive',
              'Show on the home page',
              'Off hides the whole section. Your picks are kept.'
            )}
            <FormField
              control={form.control}
              name='title'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input
                      maxLength={BEST_SELLERS_LIMITS.title.max}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {switchRow(
              'autoFill',
              'Fill automatically',
              'After your hand-picked products, add the best sellers of the sales window, then featured and best rated products. Off shows only your picks.'
            )}
            <div className='grid gap-6 md:grid-cols-3'>
              {numberField(
                'maxProducts',
                'Products on the rail',
                `${BEST_SELLERS_LIMITS.maxProducts.min} to ${BEST_SELLERS_LIMITS.maxProducts.max}. The section hides with fewer than ${BEST_SELLERS_LIMITS.maxProducts.min}.`
              )}
              {numberField(
                'salesDays',
                'Sales window (days)',
                'Paid and delivered orders from this many days count.'
              )}
              {numberField(
                'autoplaySeconds',
                'Seconds per garment',
                'How long the rail waits before moving on.'
              )}
            </div>
            <Button
              type='submit'
              disabled={isPending || !form.formState.isDirty}
            >
              {isPending ? 'Saving…' : 'Save settings'}
            </Button>
          </CardContent>
        </Card>
      </form>
    </Form>
  );
};

export default BestSellersSettingsForm;
