<script lang="ts">
	/**
	 * ContactForm
	 *
	 * Contact form driven by a definition from the forms registry: renders fields, validates and posts to the Worker.
	 *
	 * @module components
	 * @component ContactForm
	 * @author Bob Moore <bob.moore@midwestfamilymadison.com>
	 * @version 1.0.0
	 */
	import {
		validateForm,
		formEndpoint,
		forms,
		type FormDefinition,
		type FormErrors,
		type FormValues,
		type SubmitResponse,
	} from '@src/lib/forms';
	import '@styles/components/contact-form.scss';

	interface Props {
		/** Key in the `forms` registry. Must exist, or the Worker rejects it. */
		formId?: string;
	}

	let { formId = 'contact' }: Props = $props();

	const definition = forms[formId];
	if (!definition) {
		throw new Error(
			`Unknown form "${formId}". Add it to src/lib/forms.ts before rendering it.`,
		);
	}

	const uid = $props.id();
	const action = formEndpoint(definition.id);

	let pending = $state(false);
	let errors = $state<FormErrors>({});
	let formError = $state('');
	let summary = $state<HTMLDivElement | undefined>();

	const fieldId = (name: string) => `${uid}-${name}`;
	const errorId = (name: string) => `${uid}-${name}-error`;

	async function onsubmit(event: SubmitEvent) {
		event.preventDefault();
		if (pending) return;

		const form = event.currentTarget as HTMLFormElement;
		const data = new FormData(form);
		const input: FormValues = {};
		for (const [key, value] of data.entries()) {
			input[key] = typeof value === 'string' ? value : '';
		}

		// Immediate feedback only. The Worker re-validates and decides.
		const local = validateForm(definition, input);
		if (!local.ok) {
			errors = local.errors;
			formError = '';
			await Promise.resolve();
			summary?.focus();
			return;
		}

		pending = true;
		errors = {};
		formError = '';

		try {
			const response = await fetch(action, {
				method: 'POST',
				headers: {
					'content-type': 'application/json',
					'x-requested-with': 'fetch',
				},
				body: JSON.stringify(input),
			});
			const result = (await response.json()) as SubmitResponse;

			if (result.ok) {
				window.location.assign(definition.redirectTo);
				return;
			}

			errors = result.errors ?? {};
			formError =
				result.error ??
				(Object.keys(errors).length
					? ''
					: 'Something went wrong. Please try again.');
			await Promise.resolve();
			summary?.focus();
		} catch {
			formError =
				'We could not reach the server. Check your connection and try again.';
			await Promise.resolve();
			summary?.focus();
		} finally {
			pending = false;
		}
	}

	const errorList = $derived(Object.entries(errors));
</script>

<!--
  A real <form method="post" action=...> so the page works with no JavaScript:
  the Worker answers a native POST with a 303 to the thank-you page.
-->
<form class="site-form" method="post" {action} {onsubmit} novalidate>
	{#if errorList.length > 0 || formError}
		<div
			class="site-form__summary"
			role="alert"
			tabindex="-1"
			bind:this={summary}
		>
			{#if formError}
				<p>{formError}</p>
			{/if}
			{#if errorList.length > 0}
				<p>Please correct the following:</p>
				<ul>
					{#each errorList as [name, message] (name)}
						<li><a href="#{fieldId(name)}">{message}</a></li>
					{/each}
				</ul>
			{/if}
		</div>
	{/if}

	{#each definition.fields as field (field.name)}
		<div
			class="site-form__field"
			class:site-form__field--check={field.type === 'checkbox'}
		>
			{#if field.type === 'checkbox'}
				<input
					id={fieldId(field.name)}
					name={field.name}
					type="checkbox"
					required={field.required}
					aria-describedby={errors[field.name]
						? errorId(field.name)
						: undefined}
					aria-invalid={errors[field.name] ? 'true' : undefined}
				/>
				<label for={fieldId(field.name)}>{field.label}</label>
			{:else}
				<label for={fieldId(field.name)}>
					{field.label}
					{#if !field.required}<span class="site-form__optional"
							>(optional)</span
						>{/if}
				</label>
				{#if field.type === 'textarea'}
					<textarea
						id={fieldId(field.name)}
						name={field.name}
						rows="6"
						maxlength={field.maxLength}
						required={field.required}
						aria-describedby={errors[field.name]
							? errorId(field.name)
							: undefined}
						aria-invalid={errors[field.name] ? 'true' : undefined}
					></textarea>
				{:else}
					<input
						id={fieldId(field.name)}
						name={field.name}
						type={field.type}
						maxlength={field.maxLength}
						autocomplete={field.autocomplete}
						required={field.required}
						aria-describedby={errors[field.name]
							? errorId(field.name)
							: undefined}
						aria-invalid={errors[field.name] ? 'true' : undefined}
					/>
				{/if}
			{/if}

			{#if field.help}
				<p class="site-form__help">{field.help}</p>
			{/if}
			{#if errors[field.name]}
				<p class="site-form__error" id={errorId(field.name)}>
					{errors[field.name]}
				</p>
			{/if}
		</div>
	{/each}

	<!-- Honeypot. Hidden from people and from assistive tech. -->
	<div class="site-form__gotcha" aria-hidden="true">
		<label for={fieldId('_gotcha')}>Leave this field empty</label>
		<input
			id={fieldId('_gotcha')}
			name="_gotcha"
			type="text"
			tabindex="-1"
			autocomplete="off"
		/>
	</div>

	<p class="site-form__consent">{definition.consent}</p>

	<button class="button button--primary" type="submit" disabled={pending}>
		{pending ? 'Sending…' : definition.submitLabel}
	</button>
</form>
